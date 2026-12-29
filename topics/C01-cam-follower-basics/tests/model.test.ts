// C01 model against every fixture of draft/fixtures.json (values from the reference scripts, never from this model), the input rules no
// fixture covers, and the properties that topic SSOT 5.2 asks for at 3600 cam angles.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as model from '../model';
import type { ClassifyInput, DiscCamData, DiscCamInput, Tip } from '../model';

interface Tolerance { rtol: number; atol: number }
type Bag = Record<string, unknown>;
/** The input keys these fixtures use; a case reads only the ones it has. */
interface Given {
  tip: Tip; R: number; q: number; e: number; Rr: number; RrRoller?: number; baseRadius: number; pitchCircleRadius: number;
  roller: DiscCamInput; knife: DiscCamInput;
}
interface Fixture {
  id: string;
  inputs: Given;
  query?: { thetaDeg: unknown };
  expected: Bag;
  tolerance: { length?: Tolerance; angle?: Tolerance; absolute_m?: number; exact?: boolean };
}
const fixtures = ref.fixtures as unknown as Fixture[];
const rad = (deg: number) => (deg * Math.PI) / 180;
const TIPS = ['knife', 'roller', 'flat'] as const;

const near = (got: unknown, expected: unknown, tol: Tolerance, what: string) => {
  expect(typeof got, what).toBe('number');
  expect(typeof expected, what).toBe('number');
  const want = expected as number;
  expect(Math.abs((got as number) - want), `${what}: ${got as number} against ${want}`).toBeLessThanOrEqual(tol.atol + tol.rtol * Math.abs(want));
};
const length = (f: Fixture, got: unknown, want: unknown, what: string) => near(got, want, f.tolerance.length!, `${f.id} ${what}`);
const angle = (f: Fixture, got: unknown, want: unknown, what: string) => near(got, want, f.tolerance.angle!, `${f.id} ${what}`);
const absolute = (f: Fixture, got: number, want: unknown, what: string) => expect(Math.abs(got - (want as number)), `${f.id} ${what}`).toBeLessThanOrEqual(f.tolerance.absolute_m!);

const disc = (tip: Tip, R: number, q: number, e: number, Rr?: number): DiscCamInput => ({ tip, R, q, e, ...(tip === 'roller' ? { Rr: Rr! } : {}) });
/** The same case with each tip; `Rr` comes from `RrRoller` (or `Rr`) in the fixture inputs. */
const caseOf = (i: Pick<Given, 'R' | 'q'> & Partial<Given>, tip: Tip = i.tip!, e: number = i.e!) => disc(tip, i.R, i.q, e, i.RrRoller ?? i.Rr);
const solved = (input: DiscCamInput): DiscCamData => {
  const r = model.solve(input);
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as DiscCamData;
};
const at = (input: DiscCamInput, theta: number) => {
  const r = model.query(input, theta);
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as model.DiscCamPosition;
};
const s = (input: DiscCamInput, theta: number) => at(input, theta).displacement;

/** Compares each expected run output by its name. */
function outputs(f: Fixture, data: DiscCamData, want: unknown, label = '') {
  for (const [key, value] of Object.entries(want as Bag)) {
    if (key === 'pitchCurve') pitchCurve(f, data, value);
    else if (key.endsWith('Angle')) angle(f, data[key as keyof DiscCamData], value, `${label} ${key}`);
    else length(f, data[key as keyof DiscCamData], value, `${label} ${key}`);
  }
}
function pitchCurve(f: Fixture, data: DiscCamData, expected: unknown) {
  const want = expected as { centreCamFrame: number[]; radius: number };
  length(f, data.pitchCurve?.radius, want.radius, 'pitch radius');
  want.centreCamFrame.forEach((v, i) => length(f, data.pitchCurve?.centreCamFrame[i], v, `pitch centre ${i}`));
}
const only = (want: Bag, keys: string[]) => Object.fromEntries(Object.entries(want).filter(([k]) => keys.includes(k)));
const without = (want: Bag, keys: string[]) => Object.fromEntries(Object.entries(want).filter(([k]) => !keys.includes(k)));
const every5 = Array.from({ length: 73 }, (_, i) => rad(5 * i));

const perTip = (f: Fixture) => { for (const tip of TIPS) if (f.expected[tip]) outputs(f, solved(caseOf(f.inputs, tip)), f.expected[tip], tip); };

const checks: Record<string, (f: Fixture) => void> = {
  'C01-F0': (f) => {
    // Zero lift is a disc turned about its own centre: the disc radius is then the base radius.
    const data = solved(disc('roller', f.inputs.baseRadius, 0, f.inputs.e, f.inputs.Rr));
    length(f, data.primeRadius, f.expected.primeRadius, 'primeRadius');
  },
  'C01-F1': (f) => outputs(f, solved(caseOf(f.inputs)), f.expected),
  'C01-F2': (f) => {
    for (const tip of TIPS)
      for (const deg of f.query!.thetaDeg as number[]) length(f, s(caseOf(f.inputs, tip), rad(deg)), (f.expected.displacement as Record<Tip, Bag>)[tip][String(deg)], `${tip} at ${deg}`);
  },
  'C01-F3': (f) => { for (const tip of TIPS) for (const t of every5) absolute(f, s(caseOf(f.inputs, tip), 2 * Math.PI - t), s(caseOf(f.inputs, tip), t), `${tip} at ${t}`); },
  'C01-F4': (f) => {
    const gap = (tip: Tip, t: number) => s(caseOf(f.inputs, 'flat'), t) - s(caseOf(f.inputs, tip), t);
    const top = rad(f.expected.atThetaDeg as number);
    length(f, gap('knife', top), f.expected.flatMinusKnife, 'flat minus knife');
    length(f, gap('roller', top), f.expected.flatMinusRoller, 'flat minus roller');
    for (const tip of ['knife', 'roller'] as const) for (let deg = 0; deg <= 180; deg++) expect(gap(tip, rad(deg))).toBeLessThanOrEqual(gap(tip, top) + 1e-12);
    // The model's own output is the flat face over the knife edge, whichever tip is on the case.
    for (const tip of TIPS) {
      const out = solved(caseOf(f.inputs, tip)).flatKnifeGap!;
      length(f, out.gap, f.expected.flatMinusKnife, `${tip} flatKnifeGap`);
      angle(f, out.theta_rad[0], top, `${tip} flatKnifeGap angle`);
      angle(f, out.theta_rad[1], 2 * Math.PI - top, `${tip} flatKnifeGap second angle`);
    }
    expect(solved(caseOf(f.inputs, 'knife', 0.01)).flatKnifeGap).toBeUndefined();
    expect(solved(caseOf({ ...f.inputs, q: 0 }, 'knife')).flatKnifeGap).toBeUndefined();
  },
  'C01-F5': (f) => {
    for (const t of every5) {
      const [knife, roller, flat] = TIPS.map((tip) => s(caseOf(f.inputs, tip), t)) as [number, number, number];
      expect(knife).toBeLessThanOrEqual(roller + f.tolerance.absolute_m!);
      expect(roller).toBeLessThanOrEqual(flat + f.tolerance.absolute_m!);
    }
  },
  'C01-F6': (f) => {
    const { roller, knife } = f.inputs;
    for (const t of every5) absolute(f, at(roller, t).traceHeight, at(knife, t).traceHeight, `at ${t}`);
  },
  'C01-F7': (f) => { for (const e of f.inputs.e as unknown as number[]) pitchCurve(f, solved(disc('roller', f.inputs.R, f.inputs.q, e, f.inputs.Rr)), f.expected.pitchCurve); },
  'C01-F8': perTip,
  'C01-F9': perTip,
  'C01-F10': (f) => { for (const tip of TIPS) length(f, s(caseOf(f.inputs, tip), rad(f.query!.thetaDeg as number)), (f.expected.displacementAtZero as Bag)[tip], tip); },
  'C01-F11': (f) => {
    const data = solved(caseOf(f.inputs)), gap = data.pitchGap!;
    length(f, gap.smallestAlongRay, f.expected.smallestAlongRay, 'smallest along a ray');
    length(f, gap.largestAlongRay, f.expected.largestAlongRay, 'largest along a ray');
    length(f, gap.squareToCircles, f.expected.squareToCircles, 'square to the circles');
    // The same two extremes from the pitch curve itself, by following rays from the turning centre.
    const [cx, cy] = data.pitchCurve!.centreCamFrame;
    const out = (dir: number, radius: number) => { const along = cx * Math.cos(dir) + cy * Math.sin(dir); return along + Math.sqrt(radius * radius - (cx * cx + cy * cy - along * along)); };
    const gaps = Array.from({ length: 3600 }, (_, i) => out(rad(i / 10), data.pitchCurve!.radius) - out(rad(i / 10), f.inputs.R));
    length(f, Math.min(...gaps), f.expected.smallestAlongRay, 'smallest ray');
    length(f, Math.max(...gaps), f.expected.largestAlongRay, 'largest ray');
  },
  'C01-F12': (f) => {
    // The ends of the range are the samples at a quarter and three quarters of a turn.
    for (const e of [0, 0.01]) {
      const range = solved(caseOf(f.inputs, 'flat', e)).faceTouchRange!, key = `e+${Math.round(1000 * e)}_theta`;
      const end = (deg: number) => (f.expected[key + deg] as Bag).flatFromLine;
      length(f, range[0], end(270), `${key} leftmost`);
      length(f, range[1], end(90), `${key} rightmost`);
    }
    for (const [key, want] of Object.entries(f.expected as Record<string, { flatX: number; flatFromLine: number; rollerContact: number[] }>)) {
      const m = /^e\+(\d+)_theta(\d+)$/.exec(key)!, e = Number(m[1]) / 1000, t = rad(Number(m[2]));
      const flat = at(caseOf(f.inputs, 'flat', e), t), roller = at(caseOf(f.inputs, 'roller', e), t);
      length(f, flat.contactPoint[0], want.flatX, `${key} flatX`);
      length(f, flat.faceTouchOffset, want.flatFromLine, `${key} flatFromLine`);
      want.rollerContact.forEach((v: number, i: number) => length(f, roller.contactPoint[i], v, `${key} rollerContact ${i}`));
    }
  },
  // The large rollers are outside the input range, so this case goes through the exported equations.
  'C01-F13': (f) => {
    const { R, q, e } = f.inputs, t = rad(f.query!.thetaDeg as number);
    for (const [mm, want] of Object.entries(f.expected.flatAheadAt90 as Record<string, number>)) {
      const reach = R + Number(mm) / 1000;
      const flat = model.flatHeight(R, q, t) - model.flatHeight(R, q, 0);
      const roller = model.traceHeight(reach, q, e, t) - model.traceHeight(reach, q, e, 0);
      length(f, flat - roller, want, `roller ${mm} mm`);
    }
    expect(model.solve(disc('roller', R, q, e, 0.1)).diagnostics[0]!.code).toBe('Rr-range');
  },
  'C01-F14': (f) => absolute(f, at(caseOf(f.inputs), 0).traceHeight - at(caseOf(f.inputs), 2 * Math.PI).traceHeight, f.expected.heightAt0MinusHeightAt2pi, 'seam'),
  'C01-F15': (f) => {
    outputs(f, solved(caseOf(f.inputs)), without(f.expected, ['displacement']));
    for (const [deg, want] of Object.entries(f.expected.displacement as Record<string, number>)) length(f, s(caseOf(f.inputs), rad(Number(deg))), want, `at ${deg}`);
  },
  'C01-F16': (f) => {
    const roller = solved(caseOf(f.inputs, 'roller'));
    outputs(f, roller, f.expected.roller);
    length(f, roller.pitchCurve!.radius, f.expected.pitchCircleRadius, 'pitch circle');
    length(f, s(caseOf(f.inputs, 'knife'), rad(90)), f.expected.knifeAt90, 'knife at 90');
    length(f, s(caseOf(f.inputs, 'roller'), rad(90)), f.expected.rollerAt90, 'roller at 90');
    length(f, s(caseOf(f.inputs, 'flat'), rad(120)), f.expected.flatAt120, 'flat at 120');
  },
  'C01-F17': (f) => {
    outputs(f, solved(caseOf(f.inputs)), without(f.expected, ['inLineLift', 'flatFaceLift']));
    length(f, solved(caseOf(f.inputs, 'knife', 0)).lift, f.expected.inLineLift, 'lift in line');
    length(f, solved(caseOf(f.inputs, 'flat')).lift, f.expected.flatFaceLift, 'flat-face lift');
  },
  'C01-F18': (f) => { for (const tip of ['knife', 'roller'] as const) outputs(f, solved(f.inputs[tip]), f.expected[tip], tip); },
  'C01-F19': (f) => {
    const data = solved(caseOf(f.inputs));
    outputs(f, data, without(f.expected, ['pitchCircleRadius', 'largestCamRadius']));
    length(f, data.pitchCurve!.radius, f.expected.pitchCircleRadius, 'pitch circle');
    // The disc's farthest point from the turning centre is where a flat face stands highest.
    length(f, solved(caseOf(f.inputs, 'flat')).highestHeight, f.expected.largestCamRadius, 'largest cam radius');
    length(f, data.largestRadius, f.expected.largestCamRadius, 'the model’s largest radius');
  },
  'C01-F20': (f) => {
    // The item gives the pitch circle: the disc is one roller radius smaller.
    const { pitchCircleRadius, q, Rr } = f.inputs, data = solved(disc('roller', pitchCircleRadius - Rr, q, 0, Rr));
    length(f, data.pitchCurve!.radius - Rr, f.expected.R, 'disc radius');
    outputs(f, data, only(f.expected, ['baseRadius', 'primeRadius']));
  },
  'C01-F21': (f) => {
    for (const [key, want] of Object.entries(f.expected as Record<string, Bag>)) for (const tip of TIPS) length(f, s(caseOf(f.inputs, tip), rad(Number(key.slice(2)))), want[tip], `${key} ${tip}`);
  },
  'C01-F22': perTip,
  'C01-F23': (f) => {
    const r = model.solve(caseOf(f.inputs)), data = r.data as DiscCamData;
    expect(r.status).toBe(f.expected.status);
    expect(r.diagnostics.map((d) => d.code)).toEqual([f.expected.sentence]);
    length(f, data.lift, f.expected.lift, 'lift');
    for (const key of ['lowestAngle', 'highestAngle', 'riseAngle', 'returnAngle'] as const) expect(data).not.toHaveProperty(key);
    expect(data.events).toEqual([]);
    for (const t of every5) expect(at(caseOf(f.inputs), t)).toMatchObject({ displacement: 0 });
  },
  'C01-F24': (f) => {
    const [right, left] = f.inputs.e as unknown as [number, number];
    const result = (tip: Tip, e: number) => { const r = model.solve(disc(tip, f.inputs.R, f.inputs.q, e, 0.01)); return [r.status, r.diagnostics[0]?.code ?? null]; };
    expect(result('knife', right)).toEqual(f.expected.knife);
    expect(result('roller', right)).toEqual(f.expected.roller);
    expect(result('flat', right)).toEqual(f.expected.flat);
    expect(result('knife', left)).toEqual(f.expected.knifeLeft);
  },
  'C01-F25': (f) => {
    const { cases } = f.inputs as unknown as { cases: [string, Tip, number, number, number, (number | 'NaN')?][] };
    expect(cases.map((c) => c[0]).sort()).toEqual(Object.keys(f.expected).sort());
    for (const [name, tip, R, q, e, Rr] of cases) {
      const r = model.solve({ tip, R: R / 1000, q: q / 1000, e: e / 1000, ...(Rr === undefined ? {} : { Rr: Number(Rr) / 1000 }) });
      expect([r.status, r.diagnostics[0]?.code ?? null], name).toEqual(f.expected[name]);
      expect(r.diagnostics.length, name).toBeLessThanOrEqual(1);
    }
  },
  'C01-F26': (f) => {
    const tips: Record<string, Tip> = { 'knife edge': 'knife', roller: 'roller', 'flat face': 'flat' };
    for (const [name, [motion, tip, e]] of Object.entries(f.inputs as unknown as Record<string, [ClassifyInput['motion'], string, number?]>)) {
      const r = model.classifyFollower({ motion, tip: tips[tip]!, ...(e === undefined ? {} : { e: e / 1000 }) });
      const want = f.expected[name];
      if (Array.isArray(want)) expect([r.status, r.diagnostics[0]?.code], name).toEqual(want);
      else expect({ moves: r.data?.moves, touches: r.data?.touches, line: r.data?.line }, name).toEqual(want);
    }
  },
  'C01-F27': (f) => outputs(f, solved(caseOf(f.inputs)), f.expected),
};

describe('every fixture of draft/fixtures.json', () => {
  it('uses this model and convention, and each fixture has its check', () => {
    expect([ref.model, ref.conventionId]).toEqual([model.MODEL_ID, model.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Object.keys(checks));
  });
  for (const f of fixtures) it(f.id, () => checks[f.id]!(f));
});

const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const refused = (patch: Record<string, unknown>, ...want: string[]) => {
  const r = model.solve({ ...model.PRESET, ...patch } as DiscCamInput);
  expect(r.status).toBe('invalid-input');
  expect(r.data).toBeUndefined();
  expect(codes(r)).toEqual(want);
  for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); }
};

describe('input rules', () => {
  it('rejects a missing, non-numeric or non-finite value', () => {
    for (const key of ['R', 'q', 'e']) for (const v of [undefined, NaN, Infinity, '40', null]) refused({ [key]: v }, 'not-a-number');
    for (const v of [NaN, -Infinity, '10', null]) refused({ Rr: v }, 'not-a-number');
  });
  it('rejects a value outside its range or not a whole millimetre, naming each field', () => {
    for (const v of [0.019, 0.081, 0.0405]) refused({ R: v }, 'R-range');
    for (const v of [-0.001, 0.031]) refused({ q: v }, 'q-range');
    for (const v of [0.001, 0.021]) refused({ Rr: v }, 'Rr-range');
    for (const v of [-0.021, 0.021, 0.0001]) refused({ e: v }, 'e-range');
    refused({ R: 1, q: 1 }, 'R-range', 'q-range');
    refused({ R: NaN, e: 1 }, 'not-a-number', 'e-range');
  });
  it('accepts both ends of every range and a value one rounding step from a millimetre', () => {
    expect(model.solve(disc('roller', 0.08, 0.03, 0.02, 0.02)).status).toBe('valid');
    expect(model.solve(disc('roller', 0.02, 0, -0.02, 0.002)).status).toBe('valid');
    expect(model.validate(disc('knife', 0.048000000000000001, 0.009, 0))).toEqual({ ok: true, value: disc('knife', 0.048, 0.009, 0) });
    expect(model.validate(disc('roller', 0.062 - 0.014, 0.009, 0, 0.014)).ok).toBe(true);
  });
  it('rejects unknown keys, an unknown tip and a roller radius that does not belong', () => {
    refused({ colour: 'red' }, 'unknown-key');
    refused({ tip: 'mushroom' }, 'tip-unknown');
    refused({ tip: undefined }, 'tip-unknown');
    refused({ tip: 'flat' }, 'roller-key');
    refused({ Rr: undefined }, 'roller-key');
    for (const raw of [null, 7, 'case', []]) expect(codes(model.solve(raw as unknown as DiscCamInput))).toEqual(['unknown-key']);
  });
  it('a line on or past the limit is refused for a knife edge and a roller only', () => {
    refused({ R: 0.028, e: 0.018, tip: 'knife', Rr: undefined }, 'line-misses');
    refused({ R: 0.02, q: 0.015, Rr: 0.002, e: -0.007 }, 'line-misses');
    expect(model.solve(disc('roller', 0.02, 0.015, 0.006, 0.002)).status).toBe('valid');
    expect(model.solve(disc('flat', 0.02, 0.019, 0.02)).status).toBe('valid');
  });
  it('the query refuses a bad case and an angle that is not a number', () => {
    expect(codes(model.query({ ...model.PRESET, q: 0.05 }, 0))).toEqual(['q-range']);
    for (const t of [NaN, Infinity]) expect(codes(model.query(model.PRESET, t))).toEqual(['not-a-number']);
    expect(model.query(model.PRESET, -Math.PI / 2).data).toEqual(model.query(model.PRESET, 1.5 * Math.PI).data);
  });
  it('classifies only the words of SSOT 2.8', () => {
    const code = (i: Record<string, unknown>) => codes(model.classifyFollower(i as unknown as ClassifyInput));
    expect(code({ motion: 'spins', tip: 'knife', e: 0 })).toEqual(['motion-unknown']);
    expect(code({ motion: 'slides', tip: 'toString', e: 0 })).toEqual(['tip-unknown']);
    expect(code({ motion: 'slides', tip: 'knife' })).toEqual(['not-a-number']);
    expect(code({ motion: 'slides', tip: 'knife', e: NaN })).toEqual(['not-a-number']);
    expect(code({ motion: 'slides', tip: 'knife', e: 0, size: 1 })).toEqual(['unknown-key']);
  });
});

const grid = Array.from({ length: 3600 }, (_, i) => rad(i / 10));

describe('properties at 3600 cam angles (SSOT 5.2)', () => {
  const p = model.PRESET;
  const tips = (e: number) => TIPS.map((tip) => caseOf({ R: p.R, q: p.q, RrRoller: p.Rr! }, tip, e));
  it('in line: mirror images about half a turn, and knife edge <= roller <= flat face', () => {
    const [knife, roller, flat] = tips(0) as [DiscCamInput, DiscCamInput, DiscCamInput];
    for (const t of grid) {
      for (const c of [knife, roller, flat]) expect(Math.abs(s(c, t) - s(c, 2 * Math.PI - t))).toBeLessThanOrEqual(1e-12);
      expect(s(knife, t)).toBeLessThanOrEqual(s(roller, t) + 1e-12);
      expect(s(roller, t)).toBeLessThanOrEqual(s(flat, t) + 1e-12);
    }
  });
  it('a roller moves like a knife edge on a disc one roller radius larger', () => {
    for (const t of grid) expect(Math.abs(at(disc('roller', 0.04, 0.01, 0.01, 0.01), t).traceHeight - at(disc('knife', 0.05, 0.01, 0.01), t).traceHeight)).toBeLessThanOrEqual(1e-12);
  });
  it('the pitch curve, seen from the cam, is the circle it says, whatever the line', () => {
    for (const e of [0, 0.01, -0.01, 0.02]) {
      const c = disc('roller', 0.04, 0.01, e, 0.01), curve = solved(c).pitchCurve!;
      for (const t of grid) {
        const [x, y] = at(c, t).tracePoint;
        const cam = [x * Math.cos(t) + y * Math.sin(t), -x * Math.sin(t) + y * Math.cos(t)]; // turned back clockwise into the cam frame
        expect(Math.abs(Math.hypot(cam[0]! - curve.centreCamFrame[0], cam[1]! - curve.centreCamFrame[1]) - curve.radius)).toBeLessThanOrEqual(1e-12);
      }
    }
  });
  it('a line to the left mirrors the same line to the right, at every whole millimetre', () => {
    for (let mm = 1; mm <= 20; mm++)
      for (let k = 0; k < 3; k++) {
        const right = tips(mm / 1000)[k]!, left = tips(-mm / 1000)[k]!, a = solved(right), b = solved(left);
        expect(Math.abs(a.lift - b.lift)).toBeLessThanOrEqual(1e-12);
        expect(Math.abs(a.riseAngle! - b.returnAngle!)).toBeLessThanOrEqual(1e-9);
        for (let i = 0; i < 3600; i += 37) expect(Math.abs(s(left, grid[i]!) - s(right, 2 * Math.PI - grid[i]!))).toBeLessThanOrEqual(1e-12);
      }
  });
  it('the event angles are the lowest and highest positions and are reported as such', () => {
    for (const c of [...tips(0), ...tips(0.01), ...tips(-0.02)]) {
      const data = solved(c), [low, high] = data.events;
      expect(at(c, low!.theta_rad)).toMatchObject({ event: 'lowest' });
      expect(at(c, high!.theta_rad)).toMatchObject({ event: 'highest' });
      expect(at(c, low!.theta_rad + 2 * Math.PI).event).toBe('lowest');
      expect(Math.abs(s(c, low!.theta_rad))).toBeLessThanOrEqual(1e-12);
      expect(Math.abs(s(c, high!.theta_rad) - data.lift)).toBeLessThanOrEqual(1e-12);
      for (const t of grid) { expect(s(c, t)).toBeGreaterThanOrEqual(0); expect(s(c, t)).toBeLessThanOrEqual(data.lift + 1e-12); }
      expect(at(c, low!.theta_rad + 1e-6).event).toBeUndefined();
    }
  });
  it('every output over the whole input range is finite', () => {
    for (const R of [0.02, 0.05, 0.08]) for (const q of [0, 0.01, R === 0.02 ? 0.019 : 0.03]) for (const e of [-0.02, 0, 0.02]) for (const tip of TIPS) {
      const c = disc(tip, R, q, e, 0.002);
      if (model.solve(c).status !== 'valid') continue;
      const numbers = [solved(c), ...every5.map((t) => at(c, t))].flatMap((o) => JSON.stringify(o, (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'bad' : v)));
      expect(numbers.join()).not.toContain('bad');
    }
  });
});

describe('the distances the worked steps print', () => {
  it('the nearest and farthest the trace point comes give the reference’s lowest and highest heights', () => {
    let seen = 0;
    for (const f of fixtures) {
      const want = f.expected as Bag;
      if (typeof want.lowestHeight !== 'number' || f.inputs.tip === undefined || f.inputs.tip === 'flat') continue;
      const c = caseOf(f.inputs), [nearest, farthest] = solved(c).traceDistance!;
      length(f, Math.sqrt(nearest * nearest - c.e * c.e), want.lowestHeight, 'lowest height');
      length(f, Math.sqrt(farthest * farthest - c.e * c.e), want.highestHeight, 'highest height');
      seen += 1;
    }
    expect(seen).toBeGreaterThan(2);
  });
});
