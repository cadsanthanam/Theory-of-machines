// D11 model against every fixture of draft/fixtures.json, read in place, then the property tests of SSOT 5.2 and the input rules that
// no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { DesignInput, GovernorInput, GovernorPoint, GovernorRun, PorterInput, SleeveResponse, SleeveResponseInput } from '../model';

type Leaf = { value: unknown; atol?: number; rtol?: number; unit?: string; compare?: string };
type Bag = Record<string, unknown>;
type Fixture = { id: string; inputs: Bag; expected: Bag };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = new Map(fixtures.map((f) => [f.id, f]));
const RPM = model.RAD_S_PER_REV_MIN;

/** Leaves that a test has compared; at the end every leaf of every fixture must be here. */
const seen = new Set<Leaf>();
const isLeaf = (x: unknown): x is Leaf => typeof x === 'object' && x !== null && 'value' in x && ('atol' in x || 'compare' in x);

/** Compares an SI value (or list) from the model with a fixture leaf in the leaf's own unit. */
function near(got: unknown, leaf: unknown, what = ''): void {
  if (!isLeaf(leaf)) throw Error(`no fixture value for ${what}`);
  seen.add(leaf);
  const wants = [leaf.value].flat(), gots = [got].flat();
  expect(gots, what).toHaveLength(wants.length);
  wants.forEach((want, i) => {
    if (leaf.compare === 'exact') return expect(gots[i], what).toBe(want);
    expect(typeof gots[i], what).toBe('number');
    const g = (gots[i] as number) / (leaf.unit === 'rev/min' ? RPM : 1);
    expect(Math.abs(g - (want as number)), `${what} ${g} against ${String(want)}`).toBeLessThanOrEqual(leaf.atol! + leaf.rtol! * Math.abs(want as number));
  });
}
const at = (x: unknown, key: string | number) => (x as Bag)[key as string] as Bag;
const list = (x: unknown) => x as Bag[];

function data<T>(r: { status: string; data?: unknown; diagnostics: { code: string }[] }): T {
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return r.data as T;
}
const run = (p: GovernorInput) => data<GovernorRun>(model.solveGovernor(p));
const point = (p: GovernorInput, r: number) => data<GovernorPoint>(model.queryGovernor(p, r));
const respond = (p: GovernorInput, currentRadiusM: number, speedRadPerS: number) => data<SleeveResponse>(model.solveSleeveResponse({ ...p, currentRadiusM, speedRadPerS } as SleeveResponseInput));
const without = (bag: object, ...keys: string[]) => Object.fromEntries(Object.entries(bag).filter(([k]) => !keys.includes(k)));
/**
 * A fixture's inputs without the entries that are not model inputs. Some fixtures give only the data of a problem, with no travel
 * (SSOT 5.5): a travel that holds the stated radius is added, on which none of the checked values depends.
 */
function governor(inputs: Bag, extra: Bag = {}): GovernorInput {
  const p: Bag = { ...inputs, ...extra };
  for (const k of ['queryRadiusM', 'responseSpeedRadPerS', 'startRadiusM', 'note', 'currentRadiusM', 'heightM', 'radiusM', 'gStated', 'speedsRadPerS']) delete p[k];
  p.radiusLowM ??= 0.15;
  p.radiusHighM ??= 0.25;
  return p as unknown as GovernorInput;
}
const porterPreset: PorterInput = { governorType: 'porter', ballMassKg: 1.5, sleeveMassKg: 12, armLengthM: 0.25, radiusLowM: 0.15, radiusHighM: 0.2, sleeveFrictionN: 0 };
const hartnell = (over: Bag = {}) => ({ governorType: 'hartnell', ballMassKg: 2, sleeveMassKg: 5, ballArmM: 0.12, sleeveArmM: 0.08, fulcrumRadiusM: 0.12, springStiffnessNPerM: 20000, springForceLowN: 1000, radiusLowM: 0.1, radiusHighM: 0.14, sleeveFrictionN: 0, ...over }) as GovernorInput;
const watt = (armLengthM: number, radiusLowM: number, radiusHighM: number): GovernorInput => ({ governorType: 'watt', ballMassKg: 1.5, armLengthM, radiusLowM, radiusHighM });

/** Balance, rise and fall at one radius, against the keys a friction fixture gives. */
function checkFriction(p: GovernorInput, r: number, e: Bag): void {
  const q = point(p, r), w0 = q.equilibriumSpeed, rise = q.riseSpeed!, fall = q.fallSpeed!.valueSI!;
  near(w0, at(e, 'noFriction').omega, 'omega'); near(w0, at(e, 'noFriction').speed, 'speed');
  near(rise, at(e, 'rise').omega, 'rise omega'); near(rise, at(e, 'rise').speed, 'rise speed');
  near(fall, at(e, 'fall').omega, 'fall omega'); near(fall, at(e, 'fall').speed, 'fall speed');
  near(q.deadBand!.valueSI, e.deadBand, 'band'); near(q.deadBandShare!.valueSI, e.deadBandShare, 'share');
  near(rise - w0, e.aboveNoFriction, 'above'); near(w0 - fall, e.belowNoFriction, 'below');
  near(rise * rise - w0 * w0, e.omegaSquaredAbove, 'omega2 above'); near(w0 * w0 - fall * fall, e.omegaSquaredBelow, 'omega2 below');
}
/** Speeds at the three radii and the run outputs of a Hartnell setting. */
function checkSetting(p: GovernorInput, e: Bag): void {
  const r = run(p), qs = [0.1, 0.12, 0.14].map((x) => point(p, x));
  near(qs.map((q) => q.equilibriumSpeed), e.speed, 'speed');
  if (e.omega) near(qs.map((q) => q.equilibriumSpeed), e.omega, 'omega');
  near(r.stabilityClass, e.stabilityClass, 'class');
  near(r.speedRange, e.speedRange, 'range');
  if (e.springForceAtTopN) near(qs[2]!.springForceN, e.springForceAtTopN, 'spring at top');
  if (e.controllingForceN) near([qs[0]!.controllingForceN, qs[2]!.controllingForceN], e.controllingForceN, 'controlling force');
  if (e.C) near((p as { springForceLowN: number }).springForceLowN - r.isochronousSpringForceN!, e.C, 'C');
  const s = e.sensitiveness as Bag | undefined;
  if (s?.status === 'omitted') {
    expect(r.sensitiveness).toBeUndefined();
    expect(r.applicability.sensitiveness).toBe(s.applicability);
  } else if (s) near(r.sensitiveness, s, 'sensitiveness');
}
function checkPorterRange(p: GovernorInput, e: Bag): void {
  const low = point(p, p.radiusLowM), high = point(p, p.radiusHighM), r = run(p);
  for (const [q, key] of [[low, 'low'], [high, 'high']] as const) {
    const want = at(e, key);
    if (want.heightM) near(q.heightM, want.heightM, 'height');
    near(q.equilibriumSpeed, want.omega, 'omega'); near(q.equilibriumSpeed, want.speed, 'speed');
  }
  if (e.sleeveLiftM) near(r.sleeveLiftM, e.sleeveLiftM, 'lift');
  near(r.speedRange, e.speedRange, 'range');
  near((r.speedLow + r.speedHigh) / 2, e.speedMean, 'mean');
  near(r.sensitiveness, e.sensitiveness, 'sensitiveness');
}
function checkDesign(p: DesignInput, e: Bag) {
  const d = data<model.DesignData>(model.designHartnell(p));
  for (const k of ['springForceLowN', 'springForceHighN', 'springStiffnessNPerM', 'liftM', 'isochronousSpringForceN', 'designClass'] as const) if (e[k]) near(d[k], e[k], k);
  return d;
}

const checks: Record<string, (f: Fixture) => void> = {
  'D11-F0': ({ inputs, expected }) => {
    const p = watt(inputs.armLengthM as number, 0.4, 0.45), q = point(p, inputs.radiusM as number);
    near(q.equilibriumSpeed, at(expected, 'at_g_9_80665').omega); near(q.equilibriumSpeed, at(expected, 'at_g_9_80665').speed);
    const stated = model.wattSpeed(inputs.heightM as number, inputs.gStated as number);
    near(stated, at(expected, 'at_g_9_81').omega); near(stated, at(expected, 'at_g_9_81').speed);
  },
  'D11-F1': ({ inputs, expected }) => {
    for (const want of list(expected.queries)) {
      const q = point(governor(inputs), want.radiusM as unknown as number);
      near(q.heightM, want.heightM); near(q.equilibriumSpeed, want.omega); near(q.equilibriumSpeed, want.speed);
      near(q.upperArmTensionN, want.upperArmTensionN); near(q.lowerArmTensionN, want.lowerArmTensionN); near(q.controllingForceN, want.controllingForceN);
    }
  },
  'D11-F2': ({ inputs, expected }) => {
    const p = governor(inputs), r = run(p);
    near(r.sleeveLiftM, expected.sleeveLiftM); near(r.speedRange, expected.speedRange); near((r.speedLow + r.speedHigh) / 2, expected.speedMean);
    near(r.sensitiveness, expected.sensitiveness); near(r.stabilityClass, expected.stabilityClass);
    near([0.15, 0.175, 0.2].map((x) => point(p, x).speedSlope), expected.slopes);
  },
  'D11-F3': ({ inputs, expected }) => {
    for (const want of list(expected.queries)) {
      const r = want.radiusM as unknown as number, q = point(governor(inputs), r);
      near(q.equilibriumSpeed, want.omega); near(q.equilibriumSpeed, want.speed);
      near(point(porterPreset, r).equilibriumSpeed / q.equilibriumSpeed, expected.porterOverWatt);
    }
  },
  'D11-F4': ({ inputs, expected }) => {
    const p = governor(inputs) as PorterInput;
    for (const want of list(expected.loads)) {
      const lift = want.liftM as unknown as Leaf, r = model.radiusAtLift(p, lift.value as number), q = point(p, r);
      near(r, want.radiusM); near(q.liftM, want.liftM); near(q.equilibriumSpeed, want.omega); near(q.equilibriumSpeed, want.speed);
    }
  },
  'D11-F5': (f) => checkFriction(governor(f.inputs), f.inputs.queryRadiusM as number, f.expected),
  'D11-F6': (f) => checkFriction(governor(f.inputs), (f.inputs.queryRadiusM as number) ?? 0.175, f.expected),
  'D11-F7': (f) => checkFriction(governor(f.inputs), (f.inputs.queryRadiusM as number) ?? 0.2, f.expected),
  'D11-F8': ({ inputs, expected }) => {
    let r = inputs.startRadiusM as number;
    for (const step of list(expected.steps)) {
      const s = respond(governor(inputs), r, step.speedRadPerS as unknown as number);
      near(s.state, step.state); near(s.newRadiusM, step.newRadiusM); near(s.liftM, step.liftM);
      near(s.riseSpeed, step.riseSpeed); near(s.fallSpeed!.valueSI, step.fallSpeed);
      r = s.newRadiusM;
    }
  },
  'D11-F9': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const s = respond(governor(inputs), inputs.currentRadiusM as number, c.speedRadPerS as unknown as number);
      near(s.state, c.state); near(s.newRadiusM, c.newRadiusM);
      expect(s.riseSpeed).toBeUndefined();
    }
  },
  'D11-F10': ({ inputs, expected }) => {
    const p = governor(inputs) as PorterInput, out = model.queryGovernor(p, inputs.queryRadiusM as number), q = data<GovernorPoint>(out);
    near(q.riseSpeed, at(expected, 'rise').omega); near(q.riseSpeed, at(expected, 'rise').speed);
    const fall = at(expected, 'fallSpeed');
    expect(q.fallSpeed).toMatchObject({ valueSI: null, status: fall.status });
    expect(q.deadBand!.status).toBe(fall.status);
    expect(out.diagnostics.map((d) => d.code)).toContain(fall.code);
    near((p.ballMassKg + p.sleeveMassKg) * model.STANDARD_GRAVITY, expected.weightLimitN);
    const rest = respond(p, inputs.queryRadiusM as number, inputs.responseSpeedRadPerS as number);
    near(rest.state, at(expected, 'responseAtRest').state); near(rest.newRadiusM, at(expected, 'responseAtRest').newRadiusM);
  },
  'D11-F11': ({ inputs, expected }) => {
    // The isochronous values and the rise of the spring force do not depend on the setting, so any setting serves.
    const p = hartnell({ ...inputs, springForceLowN: 1000 }), r = run(p);
    near(r.isochronousSpringForceN, expected.isochronousSpringForceN); near(r.sleeveLiftM, expected.sleeveLiftM);
    near(point(p, 0.14).springForceN! - point(p, 0.1).springForceN!, expected.springForceRiseN);
    near(r.isochronousSpeed, at(expected, 'isochronous').omega); near(r.isochronousSpeed, at(expected, 'isochronous').speed);
  },
  'D11-F12': (f) => checkSetting(governor(f.inputs), f.expected),
  'D11-F13': (f) => checkSetting(governor(f.inputs), f.expected),
  'D11-F14': (f) => checkSetting(governor(f.inputs), f.expected),
  'D11-F15': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const s = respond(governor(inputs), inputs.currentRadiusM as number, c.speedRadPerS as unknown as number);
      near(s.state, c.state); near(s.newRadiusM, c.newRadiusM);
    }
    const atSpeed = respond(governor(inputs), 0.12, list(expected.cases)[0]!.speedRadPerS as unknown as number);
    expect(atSpeed.equilibriumRadiusM!.status).toBe((expected.equilibriumRadiusAtIsoSpeed as Bag).value ?? expected.equilibriumRadiusAtIsoSpeed);
    if (isLeaf(expected.equilibriumRadiusAtIsoSpeed)) seen.add(expected.equilibriumRadiusAtIsoSpeed);
  },
  'D11-F16': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const s = respond(governor(inputs), inputs.currentRadiusM as number, c.speedRadPerS as unknown as number);
      near(s.state, c.state); near(s.newRadiusM, c.newRadiusM);
    }
  },
  'D11-F17': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const s = respond(governor(inputs), inputs.currentRadiusM as number, c.speedRadPerS as unknown as number);
      near(s.state, c.state); near(s.newRadiusM, c.newRadiusM);
    }
  },
  'D11-F18': ({ inputs, expected }) => {
    const p = governor(inputs) as model.HartnellInput, r = run(p), C = p.springForceLowN - r.isochronousSpringForceN!;
    near(C, expected.C); near(C + p.sleeveFrictionN, expected.CplusF); near(C - p.sleeveFrictionN, expected.CminusF);
    near(r.riseClass, expected.riseClass); near(r.fallClass, expected.fallClass);
    const ends = [point(p, 0.1), point(p, 0.14)];
    near(ends.map((q) => q.riseSpeed), expected.riseSpeeds_100_140); near(ends.map((q) => q.fallSpeed!.valueSI), expected.fallSpeeds_100_140);
  },
  'D11-F19': ({ inputs, expected }) => {
    const p = governor(inputs) as PorterInput;
    checkPorterRange(p, expected);
    near(point(watt(p.armLengthM, p.radiusLowM, p.radiusHighM), p.radiusLowM).equilibriumSpeed, expected.wattSpeedAtLow);
  },
  'D11-F20': ({ inputs, expected }) => {
    checkFriction(governor(inputs), 0.18, at(expected, 'at_0_18'));
    checkFriction(governor(inputs), 0.22, at(expected, 'at_0_22'));
  },
  'D11-F21': ({ inputs, expected }) => {
    const { fulcrumRadiusM, ...design } = inputs, d = checkDesign(design as unknown as DesignInput, expected);
    const p = hartnell({ ...design, fulcrumRadiusM, speedLowRadPerS: undefined, speedHighRadPerS: undefined });
    const q = JSON.parse(JSON.stringify({ ...p, springForceLowN: d.springForceLowN, springStiffnessNPerM: d.springStiffnessNPerM })) as GovernorInput;
    near(point(q, 0.135).equilibriumSpeed, expected.speedAt0_135);
  },
  'D11-F22': ({ inputs, expected }) => {
    const p = watt(inputs.armLengthM as number, 0.2, 0.29), speeds = inputs.speedsRadPerS as number[];
    const radii = speeds.map((w, i) => {
      const want = at(expected, i === 0 ? 'at75' : 'at80'), r = respond(p, 0.2, w).newRadiusM;
      near(r, want.radiusM); near(point(p, r).heightM, want.heightM);
      return r;
    });
    // The rise is the change of the height h, not of the radius.
    near(point(p, radii[0]!).heightM! - point(p, radii[1]!).heightM!, expected.riseM);
  },
  'D11-F23': ({ inputs, expected }) => {
    const p = governor(inputs) as PorterInput, r = (inputs.queryRadiusM as number) ?? 0.2;
    near(point(p, r).heightM, expected.heightM);
    checkFriction(p, r, expected);
    const x = p.sleeveFrictionN / ((p.ballMassKg + p.sleeveMassKg) * model.STANDARD_GRAVITY), a = Math.sqrt(1 + x), b = Math.sqrt(1 - x);
    near((a - b) / ((a + b) / 2), expected.closedShare);
    near(2 * (point(p, r).riseSpeed! - point(p, r).equilibriumSpeed), expected.slipTwiceRise);
  },
  'D11-F24': (f) => { checkDesign(without(f.inputs, 'fulcrumRadiusM') as unknown as DesignInput, f.expected); },
  'D11-F25': ({ inputs, expected }) => {
    const L = inputs.armLengthM as number, r = inputs.queryRadiusM as number, q = point(watt(L, 0.1, 0.15), r);
    near(q.heightM, expected.heightM); near(q.equilibriumSpeed, expected.omega); near(q.equilibriumSpeed, expected.speed);
    near(model.wattSpeed(L), expected.slipArmAsHeight); near(model.wattSpeed(r), expected.slipRadiusAsHeight);
  },
  'D11-F26': ({ inputs, expected }) => {
    const p = governor(inputs) as PorterInput, w = watt(p.armLengthM, p.radiusLowM, p.radiusHighM);
    checkPorterRange(p, expected);
    near([point(w, p.radiusLowM).equilibriumSpeed, point(w, p.radiusHighM).equilibriumSpeed], expected.slipWattSpeeds);
  },
  'D11-F27': (f) => checkFriction(governor(f.inputs), (f.inputs.queryRadiusM as number) ?? 0.2, f.expected),
  'D11-F28': ({ inputs, expected }) => {
    const p = governor(inputs) as model.HartnellInput, r = inputs.queryRadiusM as number, q = point(p, r);
    near(q.equilibriumSpeed, expected.noFriction); near(q.riseSpeed, expected.riseSpeed); near(q.fallSpeed!.valueSI, expected.fallSpeed);
    near(point({ ...p, ballArmM: p.sleeveArmM, sleeveArmM: p.ballArmM }, r).riseSpeed, expected.slipArmsInverted);
    // A load that is not halved is the same as half the ball mass.
    near(point({ ...p, ballMassKg: p.ballMassKg / 2 }, r).riseSpeed, expected.slipLoadNotHalved);
  },
  'D11-F29': ({ inputs, expected }) => {
    const d = checkDesign(inputs as unknown as DesignInput, expected);
    near(d.springStiffnessNPerM * ((inputs.sleeveArmM as number) / (inputs.ballArmM as number)), expected.slipLiftAsRadius);
  },
  'D11-F30': ({ inputs, expected }) => {
    near(run(hartnell(inputs)).isochronousSpringForceN, expected.isochronousSpringForceN);
    near(run(hartnell(inputs)).isochronousSpeed, expected.isochronousSpeed);
    for (const c of list(expected.cases)) {
      const p = hartnell({ ...inputs, springForceLowN: c.springForceLowN });
      near(point(p, 0.09).equilibriumSpeed, c.speed_0_09); near(point(p, 0.11).equilibriumSpeed, c.speed_0_11);
      near(run(p).stabilityClass, c.stabilityClass);
    }
  },
  'D11-F31': ({ inputs, expected }) => {
    for (const key of ['porter', 'hartnell']) {
      const r = model.solveGovernor(inputs[key] as GovernorInput), want = at(expected, key);
      expect(r.status).toBe(want.status);
      expect(r.diagnostics.map((d) => d.code)).toEqual([want.code]);
    }
    const h = inputs.hartnell as model.HartnellInput;
    near((h.radiusHighM - h.fulcrumRadiusM) / h.ballArmM, at(expected, 'hartnell').crankRatio);
  },
  'D11-F32': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const [speedLowRadPerS, speedHighRadPerS] = c.speedsRadPerS as unknown as number[];
      const r = model.designHartnell({ ...inputs, speedLowRadPerS, speedHighRadPerS } as unknown as DesignInput);
      expect(r.status).toBe(c.status);
      expect(r.diagnostics.map((d) => d.code)).toEqual(c.code ? [c.code] : []);
      near([r.data!.springForceLowN, r.data!.springForceHighN], c.springForcesN);
      if (c.springStiffnessNPerM) near(r.data!.springStiffnessNPerM, c.springStiffnessNPerM);
      if (c.designClass) near(r.data!.designClass, c.designClass);
      if (c.isochronousSpringForceN) near(r.data!.isochronousSpringForceN, c.isochronousSpringForceN);
    }
  },
  'D11-F33': (f) => checkSetting(governor(f.inputs), f.expected),
  'D11-F34': ({ inputs, expected }) => {
    const curves: Record<string, GovernorInput> = { 'porter preset': porterPreset, 'watt, arms 0.25 m': watt(0.25, 0.15, 0.2), 'hartnell 1000 N': hartnell(), 'hartnell 1500 N': hartnell({ springForceLowN: 1500 }) };
    for (const c of list(expected.cases)) {
      const p = curves[c.case as unknown as string]!;
      const gaps = (inputs.intervals as number[]).map((n) => {
        const r = model.travelGrid(p, n), w = (x: number) => point(p, x).equilibriumSpeed;
        return Math.max(...r.slice(1).map((b, i) => Math.abs(w((r[i]! + b) / 2) - (w(r[i]!) + w(b)) / 2)));
      });
      near(gaps, c.gapsAt_25_50_100);
    }
  },
  'D11-F35': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const { model: id, ...change } = c.change as Bag & { model?: string };
      for (const k of Object.keys(change)) if (change[k] === 'NaN') change[k] = Number.NaN;
      const r = id ? model.solveSleeveResponse({ ...inputs, currentRadiusM: 0.175, speedRadPerS: 212 * RPM, ...change } as unknown as SleeveResponseInput)
        : model.solveGovernor({ ...inputs, ...change } as unknown as GovernorInput);
      expect(r.status, JSON.stringify(change)).toBe(c.status);
      expect(r.diagnostics.map((d) => d.code), JSON.stringify(change)).toContain(c.code);
    }
  },
  // Route B of the reference adds the ball's weight; the model leaves it out. The stated share must lead back to the model's speed.
  'D11-F36': ({ inputs, expected }) => {
    for (const c of list(expected.cases)) {
      const w = point(governor(inputs), c.radiusM as unknown as number).equilibriumSpeed;
      const withWeight = c.speedWithBallWeight as unknown as Leaf, change = c.changePercent as unknown as Leaf;
      seen.add(withWeight); seen.add(change);
      expect(Math.abs(((withWeight.value as number) * RPM) / w - 1 - (change.value as number) / 100)).toBeLessThanOrEqual(1e-9);
    }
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
const radii = (p: GovernorInput) => model.travelGrid(p, 10);
const close = (a: number, b: number, rel = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(rel * Math.max(1, Math.abs(a), Math.abs(b)));

describe('properties', () => {
  const porterF: PorterInput = { ...porterPreset, sleeveFrictionN: 20 };
  it('the Watt speed does not depend on the ball mass', () => {
    for (const r of [0.15, 0.175, 0.2]) close(point(watt(0.25, 0.15, 0.2), r).equilibriumSpeed, point({ ...watt(0.25, 0.15, 0.2), ballMassKg: 9 }, r).equilibriumSpeed);
  });
  it('Porter over Watt is √((m + m_s)/m) at every radius, and Porter is always stable', () => {
    for (const r of radii(porterPreset)) close(point(porterPreset, r).equilibriumSpeed / point(watt(0.25, 0.15, 0.2), r).equilibriumSpeed, Math.sqrt(13.5 / 1.5));
    for (const sleeveMassKg of [0, 5, 500]) expect(run({ ...porterPreset, sleeveMassKg }).stabilityClass).toBe('stable');
  });
  it('friction moves ω² by the same amount both ways, and the Porter band share does not depend on the radius', () => {
    const shares = radii(porterF).map((r) => {
      const q = point(porterF, r), w2 = q.equilibriumSpeed ** 2;
      close(q.riseSpeed! ** 2 - w2, w2 - q.fallSpeed!.valueSI! ** 2);
      return q.deadBandShare!.valueSI!;
    });
    for (const s of shares) close(s, shares[0]!);
  });
  it('the Hartnell class is the sign of the slope of ω(r); the isochronous speed is the same over the whole travel', () => {
    for (const springForceLowN of [800, 1000, 1200, 1300, 1500, 1800]) {
      const p = hartnell({ springForceLowN }), r = run(p), slope = Math.sign(point(p, 0.14).equilibriumSpeed - point(p, 0.1).equilibriumSpeed);
      expect(r.stabilityClass).toBe(slope > 0 ? 'stable' : 'unstable');
      expect(Math.sign(springForceLowN - r.isochronousSpringForceN!)).toBe(-slope);
    }
    const iso = hartnell({ springForceLowN: run(hartnell()).isochronousSpringForceN });
    expect(run(iso)).toMatchObject({ stabilityClass: 'isochronous', speedRange: 0, sensitiveness: 0 });
    for (const r of radii(iso)) { close(point(iso, r).equilibriumSpeed, run(iso).isochronousSpeed!, 1e-12); expect(point(iso, r).speedSlope).toBe(0); }
  });
  it('a second response at the same speed from the new radius moves nothing', () => {
    for (const p of [porterPreset, porterF, hartnell(), hartnell({ springForceLowN: 1500 }), hartnell({ sleeveFrictionN: 10 })]) {
      const q = point(p, (p.radiusLowM + p.radiusHighM) / 2);
      for (const factor of [0, 0.9, 0.98, 1, 1.02, 1.1, 3]) {
        const speed = Math.min(200, factor * q.equilibriumSpeed), first = respond(p, q.radiusM, speed), again = respond(p, first.newRadiusM, speed);
        close(again.newRadiusM, first.newRadiusM);
        if (first.state === 'rose' || first.state === 'fell') expect(['held-by-friction', 'in-balance']).toContain(again.state);
      }
    }
  });
  it('the design helper’s spring returns the two stated speeds', () => {
    const d = data<model.DesignData>(model.designHartnell({ ballMassKg: 2.5, sleeveMassKg: 6, ballArmM: 0.15, sleeveArmM: 0.1, radiusLowM: 0.12, speedLowRadPerS: 29, radiusHighM: 0.15, speedHighRadPerS: 31.5 }));
    const p = hartnell({ ballMassKg: 2.5, sleeveMassKg: 6, ballArmM: 0.15, sleeveArmM: 0.1, fulcrumRadiusM: 0.135, radiusLowM: 0.12, radiusHighM: 0.15, springForceLowN: d.springForceLowN, springStiffnessNPerM: d.springStiffnessNPerM });
    close(point(p, 0.12).equilibriumSpeed, 29); close(point(p, 0.15).equilibriumSpeed, 31.5);
  });
  it('scaling m and m_s together leaves the Porter speeds unchanged', () => {
    for (const r of radii(porterPreset)) close(point({ ...porterPreset, ballMassKg: 4.5, sleeveMassKg: 36 }, r).equilibriumSpeed, point(porterPreset, r).equilibriumSpeed);
  });
});

describe('input rules not covered by a fixture', () => {
  const codes = (r: { status: string; diagnostics: { code: string }[] }) => [r.status, ...r.diagnostics.map((d) => d.code)];
  it('refuses a missing entry, a value outside its range and something that is not a record', () => {
    expect(codes(model.solveGovernor(without(porterPreset, 'ballMassKg') as unknown as PorterInput))).toEqual(['invalid-input', 'd11.not-valid']);
    expect(codes(model.solveGovernor({ ...porterPreset, ballMassKg: 0.01 }))).toEqual(['invalid-input', 'd11.out-of-range']);
    expect(codes(model.solveGovernor({ ...porterPreset, radiusLowM: 0.001 }))).toEqual(['invalid-input', 'd11.out-of-range']);
    expect(codes(model.solveGovernor({ ...porterPreset, sleeveMassKg: -1 }))).toEqual(['invalid-input', 'd11.value-negative']);
    expect(codes(model.solveGovernor(null as unknown as PorterInput))).toEqual(['invalid-input', 'd11.not-valid']);
    expect(codes(model.solveGovernor({ ...porterPreset, ballMassKg: '1.5' as unknown as number }))).toEqual(['invalid-input', 'd11.not-valid']);
  });
  it('takes a sleeve mass of 0 and refuses a friction key on a Watt governor', () => {
    expect(model.solveGovernor({ ...porterPreset, sleeveMassKg: 0 }).status).toBe('valid');
    expect(codes(model.solveGovernor({ ...watt(0.25, 0.15, 0.2), sleeveFrictionN: 0 } as unknown as GovernorInput))).toEqual(['invalid-input', 'd11.not-valid']);
  });
  it('answers a query outside the travel as unsupported and a non-number as invalid', () => {
    for (const r of [0.149, 0.201]) expect(codes(model.queryGovernor(porterPreset, r))).toEqual(['unsupported', 'd11.radius-out-of-range']);
    expect(codes(model.queryGovernor(porterPreset, Number.NaN))).toEqual(['invalid-input', 'd11.not-valid']);
  });
  it('refuses a speed out of range and a design with the radii in the wrong order or a stopped spindle', () => {
    expect(codes(model.solveSleeveResponse({ ...porterPreset, currentRadiusM: 0.175, speedRadPerS: 201 }))).toEqual(['invalid-input', 'd11.out-of-range']);
    const d: DesignInput = { ballMassKg: 2, sleeveMassKg: 4, ballArmM: 0.1, sleeveArmM: 0.06, radiusLowM: 0.09, speedLowRadPerS: 30, radiusHighM: 0.12, speedHighRadPerS: 31 };
    expect(codes(model.designHartnell({ ...d, radiusHighM: 0.09 }))).toEqual(['invalid-input', 'd11.travel-order']);
    expect(codes(model.designHartnell({ ...d, speedLowRadPerS: 0 }))).toEqual(['invalid-input', 'd11.out-of-range']);
    expect(codes(model.designHartnell({ ...d, speedLowRadPerS: -1 }))).toEqual(['invalid-input', 'd11.rate-negative']);
  });
  it('says when friction can hold the sleeve up with the spindle stopped', () => {
    const p: PorterInput = { ...porterPreset, ballMassKg: 0.5, sleeveMassKg: 1, sleeveFrictionN: 100 }, q = model.queryGovernor(p, 0.175);
    expect(codes(q)).toEqual(['valid', 'd11.friction-holds-sleeve']);
    expect(q.data).toMatchObject({ fallSpeed: { valueSI: null, status: 'infeasible' }, deadBandShare: { valueSI: null } });
    expect(respond(p, 0.175, 0)).toMatchObject({ state: 'held-by-friction', newRadiusM: 0.175 });
  });
  it('gives the rising and falling sleeve different classes in the run, and omits them without friction', () => {
    expect(run(hartnell()).riseClass).toBeUndefined();
    expect(run({ ...porterPreset, sleeveFrictionN: 20 })).toMatchObject({ riseClass: 'stable', fallClass: 'stable' });
  });
});

describe('the figures that follow from the equations', () => {
  const want = (id: string) => file.fixtures.find((f) => f.id === id)!.expected as unknown as Record<string, { value: number } & Record<string, { value: number }>>;
  it('reads a Watt governor backwards to its height, and the rise between two speeds', () => {
    const p4 = want('D11-F22'), w75 = (75 * Math.PI) / 30, w80 = (80 * Math.PI) / 30;
    expect(model.wattHeightM(w75)).toBeCloseTo(p4['at75']!['heightM']!.value, 12);
    expect(model.wattHeightM(w80)).toBeCloseTo(p4['at80']!['heightM']!.value, 12);
    expect(model.wattRiseM(w75, w80)).toBeCloseTo(p4['riseM']!.value, 12);
  });
  it('gives the weight, the middle speed, the pull on a ball and the steps of ω²', () => {
    expect(model.weightN(6)).toBeCloseTo(6 * 9.80665, 12);
    expect(model.meanSpeed(10, 14)).toBe(12);
    expect(model.ballPullN(2, 10, 0.1)).toBeCloseTo(20, 12);
    expect(model.squaredSpeedShifts(5, 6, 4)).toEqual({ above: 11, below: 9 });
  });
});
