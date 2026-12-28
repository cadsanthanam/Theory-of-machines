// C02 model against every fixture of draft/fixtures.json (values from the reference scripts, never from this model), the input rules no
// fixture covers, and the properties that topic SSOT 5.2 asks for at 3600 cam angles for every pair of laws.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as model from '../model';
import type { LawKey, MotionData, MotionInput, MotionPosition } from '../model';

type Bag = Record<string, unknown>;
/** The learner tolerances of SSOT 3.6 (F22 to F29) or the model tolerance of 2.9. */
interface Tolerance { rtol: number; atol?: number; s_atol_mm?: number; v_atol?: number; a_atol?: number; time_atol_s?: number; angle_atol_deg?: number; speed_atol_rpm?: number }
interface Fixture { id: string; inputs: Bag; expected: Bag; tolerance: Tolerance }
const fixtures = ref.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;
const TAU = 2 * Math.PI, rad = (deg: number) => (deg * Math.PI) / 180, rpm = (n: number) => (n * TAU) / 60;

type Quantity = 's' | 'v' | 'a' | 'j' | 'time' | 'angle' | 'speed' | 'number';
function near(f: Fixture, got: unknown, want: unknown, quantity: Quantity, what: string) {
  expect(typeof got, `${f.id} ${what}`).toBe('number');
  expect(typeof want, `${f.id} ${what}`).toBe('number');
  const t = f.tolerance, own = { s: (t.s_atol_mm ?? 0) / 1000 || undefined, v: t.v_atol, a: t.a_atol, j: undefined, time: t.time_atol_s, angle: t.angle_atol_deg === undefined ? undefined : rad(t.angle_atol_deg), speed: t.speed_atol_rpm === undefined ? undefined : rpm(t.speed_atol_rpm), number: undefined }[quantity];
  const atol = own ?? t.atol ?? 0;
  expect(Math.abs((got as number) - (want as number)), `${f.id} ${what}: ${got as number} against ${want as number}`).toBeLessThanOrEqual(atol + t.rtol * Math.abs(want as number));
}
const nearAll = (f: Fixture, got: readonly number[], want: unknown, quantity: Quantity, what: string) => {
  const list = want as number[];
  expect(got, `${f.id} ${what}`).toHaveLength(list.length);
  list.forEach((w, i) => near(f, got[i], w, quantity, `${what} ${i}`));
};

const solved = (p: MotionInput): MotionData => {
  const r = model.solve(p);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as MotionData;
};
const at = (p: MotionInput, theta: number): MotionPosition => {
  const r = model.query(p, theta);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code)}`);
  return r.data as MotionPosition;
};
/** The eight parameters of a fixture, leaving its query keys out. */
const program = (i: Bag): MotionInput =>
  Object.fromEntries(['lift', 'riseAngle', 'topDwell', 'returnAngle', 'bottomDwell', 'riseLaw', 'returnLaw', 'camSpeed'].map((k) => [k, i[k]])) as unknown as MotionInput;
const make = (liftMm: number, rise: number, top: number, ret: number, riseLaw: LawKey, returnLaw: LawKey, camSpeed: number): MotionInput =>
  ({ lift: liftMm / 1000, riseAngle: rad(rise), topDwell: rad(top), returnAngle: rad(ret), bottomDwell: rad(360 - rise - top - ret), riseLaw, returnLaw, camSpeed });
/** Lift, one stroke angle and a speed: the law comparisons of the solved problems. */
const stroke = (i: Bag, key: LawKey, angle = i.strokeAngle as number): MotionInput => ({
  lift: i.lift as number, riseAngle: angle, topDwell: 0, returnAngle: angle, bottomDwell: TAU - 2 * angle,
  riseLaw: key, returnLaw: key, camSpeed: i.camSpeed as number,
});

/**
 * Position values at an angle. At a join the fixtures give the values of the side that starts there; a quantity that jumps has no value of
 * its own there, so it is read from `atJoin.after` and the position must say `singular` (SSOT 2.7).
 */
function point(f: Fixture, p: MotionInput, theta: number, want: unknown, what: string) {
  const got = at(p, theta), values = { s: got.displacement, v: got.velocity, a: got.acceleration, j: got.jerk };
  if (got.atJoin?.class === 'acceleration-step') expect([got.jerk.status, got.jerk.valueSI], what).toEqual(['singular', null]);
  if (got.atJoin?.class === 'velocity-step') expect([got.acceleration.status, got.jerk.status], what).toEqual(['singular', 'singular']);
  for (const [k, w] of Object.entries(want as Bag)) {
    const own = values[k as 's'].valueSI;
    near(f, own ?? got.atJoin?.after[k as 'v' | 'a' | 'j'], w, k as Quantity, `${what} ${k}`);
  }
}
/** The same on one side of a join: rates from `atJoin`, position from the position. */
function side(f: Fixture, p: MotionInput, theta: number, which: 'before' | 'after', want: unknown, what: string) {
  const got = at(p, theta), join = got.atJoin![which];
  for (const [k, w] of Object.entries(want as Bag)) near(f, k === 's' ? got.displacement.valueSI : join[k as 'v' | 'a' | 'j'], w, k as Quantity, `${what} ${which} ${k}`);
}
function joins(f: Fixture, p: MotionInput, want: unknown, count = true) {
  const got = solved(p).joins, list = want as { angle: number; class: string; dv: number; da: number; dj: number }[];
  if (count) expect(got.map((j) => j.class), f.id).toEqual(list.map((j) => j.class));
  list.forEach((w, i) => {
    expect(got[i]!.class, `${f.id} join ${i}`).toBe(w.class);
    near(f, got[i]!.angle, w.angle, 'angle', `join ${i} angle`);
    near(f, got[i]!.steps.v, w.dv, 'v', `join ${i} dv`);
    near(f, got[i]!.steps.a, w.da, 'a', `join ${i} da`);
    near(f, got[i]!.steps.j, w.dj, 'j', `join ${i} dj`);
  });
}
function peaks(f: Fixture, got: MotionData['strokePeaks'][number], want: unknown, what: string) {
  const w = want as Bag;
  expect([got.stroke, got.law], `${f.id} ${what}`).toEqual([w.stroke, w.law]);
  near(f, got.duration, w.duration, 'time', `${what} duration`);
  near(f, got.velocity, w.velocity, 'v', `${what} v`);
  near(f, got.acceleration, w.acceleration, 'a', `${what} a`);
  if (w.jerk !== undefined) near(f, got.jerk, w.jerk, 'j', `${what} j`);
}
const allPeaks = (f: Fixture, p: MotionInput, want: unknown) => (want as unknown[]).forEach((w, i) => peaks(f, solved(p).strokePeaks[i]!, w, `peak ${i}`));
const deg = (key: string) => rad(Number(key));

const checks: Record<string, (f: Fixture) => void> = {
  'C02-F0': (f) => point(f, program(f.inputs), f.inputs.theta as number, f.expected, 'starter'),
  'C02-F1': (f) => {
    for (const [key, rows] of Object.entries(f.expected as Record<LawKey, number[][]>))
      (f.inputs.u as number[]).forEach((u, i) => nearAll(f, [...model.law(key as LawKey, u)], rows[i], 'number', `${key} at ${u}`));
  },
  'C02-F2': (f) => {
    for (const s of ['before', 'after'] as const) nearAll(f, [...model.law(f.inputs.law as LawKey, f.inputs.u as number, s)], f.expected[s], 'number', s);
  },
  'C02-F3': (f) => {
    for (const [key, ends] of Object.entries(f.expected as Record<LawKey, { u0: number[]; u1: number[] }>)) {
      nearAll(f, model.law(key as LawKey, 0).slice(1), ends.u0, 'number', `${key} start`);
      nearAll(f, model.law(key as LawKey, 1).slice(1), ends.u1, 'number', `${key} end`);
      // The table is also the limit of the formulas from inside the stroke.
      nearAll({ ...f, tolerance: { rtol: 1e-6, atol: 1e-6 } }, model.law(key as LawKey, 1e-12).slice(1), ends.u0, 'number', `${key} near 0`);
      nearAll({ ...f, tolerance: { rtol: 1e-6, atol: 1e-6 } }, model.law(key as LawKey, 1 - 1e-12).slice(1), ends.u1, 'number', `${key} near 1`);
    }
  },
  'C02-F4': (f) => {
    for (const [key, want] of Object.entries(f.expected as Record<LawKey, number[]>)) {
      const factors = model.SHAPE_FACTORS[key as LawKey];
      nearAll(f, factors.map((x) => x.value), want, 'number', key);
      // Each is reached where the table says, and nothing on the open stroke is larger.
      factors.forEach((factor, k) => {
        const sizes = Array.from({ length: 2001 }, (_, i) => Math.abs(model.law(key as LawKey, i / 2000)[(k + 1) as 1 | 2 | 3]));
        expect(Math.max(...sizes.slice(1, -1)), `${key} ${k}`).toBeLessThanOrEqual(factor.value + 1e-9);
        if (factor.u !== 'every') for (const u of factor.u) expect(Math.abs(Math.abs(model.law(key as LawKey, u)[(k + 1) as 1]) - factor.value), `${key} ${k} at ${u}`).toBeLessThanOrEqual(1e-9);
      });
    }
  },
  'C02-F5': (f) => {
    const limit = f.expected.largestDepartureBelow as number, n = f.inputs.points as number;
    for (const key of model.LAWS)
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), a = model.law(key, u), b = model.law(key, 1 - u, 'before');
        expect(Math.abs(a[0] + b[0] - 1), key).toBeLessThanOrEqual(limit);
        expect(Math.abs(a[1] - b[1]), key).toBeLessThanOrEqual(limit);
        expect(Math.abs(a[2] + b[2]), key).toBeLessThanOrEqual(limit);
      }
  },
  'C02-F6': (f) => {
    const p = program(f.inputs), data = solved(p), e = f.expected;
    near(f, model.camSpeedFromRpm(200), e.camSpeed, 'speed', 'speed');
    near(f, data.turnTime, e.turnTime, 'time', 'turn');
    nearAll(f, data.segments.map((s) => s.duration), [e.riseTime, e.topDwellTime, e.returnTime, e.bottomDwellTime], 'time', 'segments');
    for (const [name, i] of [['riseScales', 0], ['returnScales', 2]] as const) {
      const T = data.segments[i]!.duration;
      nearAll(f, [p.lift / T, p.lift / T ** 2, p.lift / T ** 3], e[name], 'number', name);
    }
  },
  'C02-F7': (f) => {
    for (const [key, want] of Object.entries(f.expected)) point(f, program(f.inputs), deg(key), want, key);
  },
  'C02-F8': (f) => {
    joins(f, program(f.inputs), f.expected.joins);
    expect(model.solve(program(f.inputs)).status).toBe(f.expected.runStatus);
  },
  'C02-F9': (f) => allPeaks(f, program(f.inputs), f.expected.peaks),
  'C02-F10': (f) => {
    const fast = at(program(f.inputs), f.inputs.theta as number), slow = at({ ...program(f.inputs), camSpeed: program(f.inputs).camSpeed / 2 }, f.inputs.theta as number);
    near(f, fast.displacement.valueSI, f.expected.s, 's', 's');
    near(f, fast.velocity.valueSI! / slow.velocity.valueSI!, f.expected.velocityRatio, 'number', 'v ratio');
    near(f, fast.acceleration.valueSI! / slow.acceleration.valueSI!, f.expected.accelerationRatio, 'number', 'a ratio');
    near(f, fast.jerk.valueSI! / slow.jerk.valueSI!, f.expected.jerkRatio, 'number', 'j ratio');
  },
  'C02-F11': (f) => {
    // Straight lines between samples one degree apart, checked at 49 points inside each degree. Every join of this case is a whole degree.
    const made = model.prepare(program(f.inputs));
    if (!made.ok) throw new Error('refused');
    const w = program(f.inputs).camSpeed, values = (theta: number, s: model.Side) => { const m = made.program.at(theta, s); return [m.s, w * m.slope, w * w * m.slope2, w * w * w * m.slope3]; };
    const worst = [0, 0, 0, 0];
    for (let d = 0; d < 360; d++) {
      const from = values(rad(d), 'after'), to = values(rad(d + 1), 'before');
      for (let k = 1; k < 50; k++) {
        const inside = values(rad(d + k / 50), 'after');
        inside.forEach((x, q) => { worst[q] = Math.max(worst[q]!, Math.abs(from[q]! + ((to[q]! - from[q]!) * k) / 50 - x)); });
      }
    }
    (['s', 'v', 'a', 'j'] as const).forEach((k, q) => near(f, worst[q], f.expected[k], k, k));
  },
  'C02-F12': (f) => {
    for (const [key, want] of Object.entries(f.expected as Record<LawKey, Bag>)) {
      const p: MotionInput = { ...program(f.inputs), riseLaw: key as LawKey };
      allPeaks(f, p, want.peaks);
      for (const [angle, w] of Object.entries(want.at as Bag)) {
        if (at(p, deg(angle)).atJoin) side(f, p, deg(angle), 'after', w, `${key} ${angle}`);
        else point(f, p, deg(angle), w, `${key} ${angle}`);
      }
      joins(f, p, want.joins);
      if (want.before60) side(f, p, rad(60), 'before', want.before60, key);
    }
  },
  'C02-F13': (f) => {
    for (const [key, want] of Object.entries(f.expected)) peaks(f, solved({ ...program(f.inputs), riseLaw: key as LawKey, returnLaw: key as LawKey }).strokePeaks[1]!, want, key);
  },
  'C02-F14': (f) => {
    const p = program(f.inputs);
    near(f, model.camSpeedFromRpm(240), f.expected.camSpeed, 'speed', 'speed');
    near(f, solved(p).segments[0]!.duration, f.expected.riseTime, 'time', 'rise time');
    point(f, p, f.inputs.theta as number, f.expected.at50, '50');
    peaks(f, solved(p).strokePeaks[0]!, f.expected.peaks, 'rise');
  },
  'C02-F15': (f) => {
    const p = program(f.inputs);
    near(f, solved(p).segments[0]!.duration, f.expected.riseTime, 'time', 'rise time');
    point(f, p, rad(30), f.expected.at30, '30');
    point(f, p, rad(60), f.expected.at60, '60');
    side(f, p, rad(45), 'before', f.expected.at45before, '45');
    side(f, p, rad(45), 'after', f.expected.at45after, '45');
  },
  'C02-F16': (f) => {
    const p = program(f.inputs);
    near(f, model.camSpeedFromRpm(300), f.expected.camSpeed, 'speed', 'speed');
    near(f, solved(p).segments[0]!.duration, f.expected.riseTime, 'time', 'rise time');
    point(f, p, rad(25), f.expected.at25, '25');
    point(f, p, rad(50), f.expected.at50, '50');
    peaks(f, solved(p).strokePeaks[0]!, f.expected.peaks, 'rise');
  },
  'C02-F17': (f) => {
    const p = program(f.inputs);
    nearAll(f, solved(p).segments.map((s) => s.duration), f.expected.times, 'time', 'times');
    for (const [angle, w] of Object.entries(f.expected.at as Bag)) point(f, p, deg(angle), w, angle);
    allPeaks(f, p, f.expected.peaks);
  },
  'C02-F18': (f) => {
    joins(f, program(f.inputs), f.expected.simpleHarmonic);
    const cycloidal: MotionInput = { ...program(f.inputs), riseLaw: 'cycloidal', returnLaw: 'cycloidal' };
    joins(f, cycloidal, f.expected.cycloidal);
    expect(model.solve(cycloidal).status).toBe('valid');
  },
  'C02-F19': (f) => {
    const p = program(f.inputs);
    joins(f, p, f.expected.joins);
    near(f, at(p, rad(40)).velocity.valueSI, f.expected.velocityAt40, 'v', 'v at 40');
  },
  'C02-F20': (f) => { for (const [key, want] of Object.entries(f.expected)) peaks(f, solved(stroke(f.inputs, key as LawKey)).strokePeaks[0]!, want, key); },
  'C02-F21': (f) => {
    const { cycloidalAt250, ...four } = f.expected;
    for (const [key, want] of Object.entries(four)) peaks(f, solved(stroke(f.inputs, key as LawKey)).strokePeaks[0]!, want, key);
    near(f, solved({ ...stroke(f.inputs, 'cycloidal'), camSpeed: rpm(250) }).strokePeaks[0]!.acceleration, cycloidalAt250, 'a', 'at 250');
  },
  'C02-F22': (f) => {
    const data = solved(program(f.inputs));
    near(f, data.segments[0]!.duration, f.expected.riseTime, 'time', 'rise');
    near(f, data.segments[2]!.duration, f.expected.returnTime, 'time', 'return');
    near(f, data.segments[2]!.end, f.expected.lowestAgainAt, 'angle', 'lowest again');
  },
  'C02-F23': (f) => {
    // The item asks for the speed; the model is then run at that speed and must give the stated rise time.
    const speed = f.expected.camSpeed as number, data = solved(make(20, 90, 45, 90, 'simple-harmonic', 'simple-harmonic', speed));
    near(f, data.segments[0]!.duration, f.inputs.riseTime, 'time', 'rise time at that speed');
    near(f, data.segments[1]!.duration, f.expected.dwell45Time, 'time', '45 degree dwell');
  },
  'C02-F24': (f) => {
    const p = program(f.inputs), back = solved(p).strokePeaks[1]!;
    point(f, p, rad(240), f.expected.at240, '240');
    near(f, back.velocity, (f.expected.returnPeaks as number[])[0], 'v', 'return v');
    near(f, back.acceleration, (f.expected.returnPeaks as number[])[1], 'a', 'return a');
  },
  'C02-F25': (f) => {
    const p = program(f.inputs), up = solved(p).strokePeaks[0]!;
    near(f, up.duration, f.expected.duration, 'time', 'duration');
    near(f, up.velocity, f.expected.largestVelocity, 'v', 'largest v');
    near(f, (up.velocityAt as number[])[0], f.expected.atAngle, 'angle', 'where');
    near(f, up.acceleration, f.expected.largestAcceleration, 'a', 'largest a');
    near(f, at(p, rad(105)).displacement.valueSI, f.expected.sAt105, 's', 's at 105');
  },
  'C02-F26': (f) => {
    joins(f, program(f.inputs), f.expected.joins);
    for (const t of f.expected.insideStrokes as number[]) expect(at(program(f.inputs), t)).not.toHaveProperty('atJoin');
  },
  'C02-F27': (f) => {
    const p = program(f.inputs);
    joins(f, p, f.expected.joinsUVStroke, false);
    for (const t of [0, rad(60)]) {
      const q = at(p, t);
      expect([q.acceleration.status, q.jerk.status, q.slope2.status, q.slope3.status]).toEqual(['singular', 'singular', 'singular', 'singular']);
      expect([q.acceleration.valueSI, q.jerk.valueSI]).toEqual([null, null]);
    }
  },
  'C02-F28': (f) => {
    for (const [key, want] of Object.entries(f.expected.largestAcceleration as Bag)) {
      const up = solved(stroke(f.inputs, key as LawKey)).strokePeaks[0]!;
      near(f, up.duration, f.expected.duration, 'time', `${key} duration`);
      near(f, up.acceleration, want, 'a', key);
    }
  },
  'C02-F29': (f) => {
    const i = f.inputs as { designA: { law: LawKey; angle: number }; designB: { law: LawKey; angle: number } } & Bag;
    const largest = (d: { law: LawKey; angle: number }, camSpeed = i.camSpeed as number) => solved({ ...stroke(i, d.law, d.angle), camSpeed }).strokePeaks[0]!.acceleration;
    near(f, largest(i.designA), f.expected.a, 'a', 'design A');
    near(f, largest(i.designB), f.expected.b, 'a', 'design B');
    near(f, largest(i.designB, rpm(450)), f.expected.bAt450, 'a', 'design B at 450');
  },
  'C02-F30': (f) => {
    const p = program(f.inputs), limit = f.expected.largestDepartureBelow as number, n = f.inputs.angles as number;
    for (let i = 0; i < n; i++) {
      const t = rad((90 * i) / (n - 1)), up = at(p, t), down = at(p, t + Math.PI);
      expect(Math.abs(down.displacement.valueSI! - (p.lift - up.displacement.valueSI!))).toBeLessThanOrEqual(limit);
      expect(Math.abs(down.velocity.valueSI! + up.velocity.valueSI!)).toBeLessThanOrEqual(limit);
      expect(Math.abs(down.acceleration.valueSI! + up.acceleration.valueSI!)).toBeLessThanOrEqual(limit);
    }
  },
  // A flat face on C01's disc cam of eccentricity h/2 moves as q (1 - cos theta).
  'C02-F31': (f) => {
    const p = program(f.inputs), q = p.lift / 2;
    for (let d = 0; d <= 360; d += 5) expect(Math.abs(at(p, rad(d)).displacement.valueSI! - q * (1 - Math.cos(rad(d))))).toBeLessThanOrEqual(f.expected.largestDifferenceBelow_m as number);
    expect(solved(p).joins.map((j) => j.class)).toEqual([f.expected.joinClass, f.expected.joinClass]);
  },
  'C02-F32': (f) => {
    for (const c of f.expected.cases as { rise: number; return: number; law: LawKey; class: string; da: number; dv: number }[]) {
      const p: MotionInput = { lift: f.inputs.lift as number, riseAngle: c.rise, topDwell: 0, returnAngle: c.return, bottomDwell: TAU - c.rise - c.return, riseLaw: c.law, returnLaw: c.law, camSpeed: f.inputs.camSpeed as number };
      const join = solved(p).joins.find((j) => Math.abs(j.angle - c.rise) < 1e-9)!;
      expect([join.from, join.to, join.class]).toEqual(['rise', 'return', c.class]);
      near(f, join.steps.a, c.da, 'a', 'da');
      near(f, join.steps.v, c.dv, 'v', 'dv');
    }
  },
  'C02-F33': (f) => {
    const q = at(program(f.inputs), f.inputs.theta as number);
    near(f, q.atJoin!.before.a, f.expected.aBefore, 'a', 'before');
    near(f, q.atJoin!.after.a, f.expected.aAfter, 'a', 'after');
    expect(q.atJoin!.class).toBe(f.expected.class);
  },
  'C02-F34': (f) => {
    const [zero, turn] = (f.inputs.theta as number[]).map((t) => at(program(f.inputs), t));
    expect(turn).toEqual(zero);
    point(f, program(f.inputs), 0, f.expected.both, 'zero');
  },
  'C02-F35': (f) => {
    const p = program(f.inputs), eps = f.inputs.offset as number;
    for (const [key, want] of Object.entries(f.expected as Record<string, { minus: number[]; plus: number[]; atJoin: boolean }>)) {
      for (const [sign, values] of [[-1, want.minus], [1, want.plus]] as const) {
        const t = deg(key) + sign * eps, q = at(p, t < 0 ? t + TAU : t);
        near(f, q.velocity.valueSI, values[0], 'v', `${key} ${sign} v`);
        near(f, q.acceleration.valueSI, values[1], 'a', `${key} ${sign} a`);
        expect('atJoin' in q).toBe(want.atJoin);
      }
    }
  },
  'C02-F36': (f) => {
    const cases = f.expected.cases as { inputs: Bag; code: string }[];
    expect(cases).toHaveLength(f.inputs.cases as number);
    for (const c of cases) {
      const raw = Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v === 'Infinity' ? Infinity : v]));
      const r = model.solve(raw as unknown as MotionInput);
      if (c.code === 'valid') expect(['valid', 'event-limited'], JSON.stringify(c.inputs)).toContain(r.status);
      else expect([r.status, r.diagnostics.map((d) => d.code)], JSON.stringify(c.inputs)).toEqual(['invalid-input', [c.code]]);
    }
  },
  'C02-F37': (f) => {
    const angles: Record<string, number> = { '-0.1': -0.1, '0': 0, '2pi': TAU, '2pi+1e-9': TAU + 1e-9, '7': 7, NaN: NaN };
    for (const q of f.expected.queries as { theta: string; status: string; reason: string | null }[]) {
      const r = model.query(model.PRESET, angles[q.theta]!);
      expect(r.status === 'event-limited' ? 'valid' : r.status, q.theta).toBe(q.status);
      expect(r.diagnostics[0]?.code ?? null, q.theta).toBe(q.reason);
    }
  },
  'C02-F38': (f) => {
    const slow = solved(program(f.inputs.slow as Bag)).strokePeaks, fast = solved(program(f.inputs.fast as Bag)).strokePeaks;
    near(f, slow[0]!.acceleration, f.expected.slowRiseAcceleration, 'a', 'slow a');
    near(f, slow[1]!.velocity, f.expected.slowReturnVelocity, 'v', 'slow v');
    near(f, fast[1]!.acceleration, f.expected.fastReturnAcceleration, 'a', 'fast a');
    near(f, fast[1]!.jerk, f.expected.fastReturnJerk, 'j', 'fast j');
  },
  'C02-F39': (f) => {
    for (const [key, want] of Object.entries(f.expected)) {
      const q = at(program(f.inputs), deg(key));
      nearAll(f, [q.shape, q.shapeSlope, q.shapeSlope2, q.shapeSlope3], want, 'number', key);
    }
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('uses this model and convention, and each fixture has its check', () => {
    expect([ref.model, ref.conventionId]).toEqual([model.MODEL_ID, model.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Object.keys(checks));
    for (const [k, v] of Object.entries(program(byId('C02-F6').inputs))) {
      const own = model.PRESET[k as keyof MotionInput];
      if (typeof v === 'number') expect(own, k).toBeCloseTo(v, 12);
      else expect(own, k).toBe(v);
    }
  });
  for (const f of fixtures) it(f.id, () => checks[f.id]!(f));
});

const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const refused = (patch: Bag, ...want: string[]) => {
  const r = model.solve({ ...model.PRESET, ...patch } as MotionInput);
  expect(r.status).toBe('invalid-input');
  expect(r.data).toBeUndefined();
  expect(codes(r)).toEqual(want);
  for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); }
};

describe('input rules', () => {
  it('rejects values that are not finite numbers, and both range ends hold', () => {
    for (const k of ['lift', 'riseAngle', 'topDwell', 'returnAngle', 'bottomDwell', 'camSpeed']) for (const v of [NaN, -Infinity, '1', null]) refused({ [k]: v }, 'not-a-number');
    for (const v of [0.0009, 0.1001, -0.02]) refused({ lift: v }, 'lift-range');
    for (const v of [rad(9.999), rad(340.001), -1]) refused({ returnAngle: v }, 'return-range');
    for (const v of [0.0999, 200.01]) refused({ camSpeed: v }, 'speed-range');
    refused({ bottomDwell: -0.1 }, 'dwell-negative');
    expect(model.validate({ ...model.PRESET, lift: 0.1, camSpeed: 0.1 }).ok).toBe(true);
    expect(model.validate(make(1, 340, 0, 10, 'cycloidal', 'cycloidal', 200)).ok).toBe(true);
  });
  it('rejects unknown laws and keys, missing keys and things that are not a case', () => {
    refused({ returnLaw: 'toString' }, 'unknown-law');
    refused({ colour: 'red' }, 'unknown-key');
    refused({ riseLaw: undefined }, 'missing-key');
    for (const raw of [null, 5, [], 'case']) expect(codes(model.solve(raw as unknown as MotionInput))).toEqual(['missing-key']);
  });
  it('reports each fault it can tell on its own, and the sum only when the angles are sound', () => {
    refused({ lift: 1, camSpeed: 0 }, 'lift-range', 'speed-range');
    refused({ riseAngle: rad(130) }, 'angles-sum');
    refused({ riseAngle: rad(5) }, 'rise-range');
    expect(model.solve({ ...model.PRESET, riseAngle: rad(130) }).diagnostics[0]!.message).toContain('370°');
  });
  it('a query of a refused program is refused too', () => {
    expect(model.query({ ...model.PRESET, lift: 0 }, 0)).toMatchObject({ status: 'invalid-input' });
    expect(model.query(model.PRESET, Infinity)).toMatchObject({ status: 'unsupported' });
  });
});

/** The class of a join, predicted from the end values of the two sides alone (SSOT 2.3 and 2.5). */
function predicted(p: MotionInput, before: { key?: LawKey; beta: number; up: number }, after: { key?: LawKey; beta: number; up: number }) {
  const side = (s: typeof before, end: 0 | 1) => (s.key ? model.END_VALUES[s.key][end].map((x, n) => (s.up * p.lift * x) / s.beta ** (n + 1)) : [0, 0, 0]);
  const a = side(before, 1), b = side(after, 0), shortest = Math.min(p.riseAngle, p.returnAngle);
  const jumps = (n: number) => Math.abs(b[n]! - a[n]!) > (1e-9 * p.lift) / shortest ** (n + 1);
  return jumps(0) ? 'velocity-step' : jumps(1) ? 'acceleration-step' : jumps(2) ? 'jerk-step' : 'smooth';
}
const grid = Array.from({ length: 3600 }, (_, i) => rad(i / 10));

describe('properties for every pair of laws (SSOT 5.2)', () => {
  const pairs = model.LAWS.flatMap((up) => model.LAWS.map((down) => [up, down] as const));
  for (const [riseLaw, returnLaw] of pairs)
    it(`${riseLaw} then ${returnLaw}`, () => {
      // One program with both waits and one with a stroke meeting a stroke at both ends.
      for (const p of [make(20, 120, 60, 90, riseLaw, returnLaw, 20), make(30, 200, 0, 160, riseLaw, returnLaw, 20)]) {
        const made = model.prepare(p);
        if (!made.ok) throw new Error('refused');
        const { segments, joins } = made.program, w = p.camSpeed;
        for (const t of grid) {
          const m = made.program.at(t), q = at(p, t);
          expect(m.s).toBeGreaterThanOrEqual(-1e-15);
          expect(m.s).toBeLessThanOrEqual(p.lift + 1e-15);
          const rates = [[q.velocity, w * m.slope], [q.acceleration, w * w * m.slope2], [q.jerk, w * w * w * m.slope3]] as const;
          for (const [got, want] of rates) {
            if (got.status === 'valid') expect(got.valueSI).toBe(want);
            else { expect(got.status).toBe('singular'); expect(got.valueSI).toBeNull(); expect(q.atJoin).toBeDefined(); }
          }
        }
        for (const join of joins) {
          expect(Math.abs(made.program.at(join.angle, 'before').s - made.program.at(join.angle, 'after').s)).toBeLessThanOrEqual(1e-12); // s never jumps
          const inner = join.from === join.to && segments.length > 1;
          if (inner) { expect(join.class).toBe('acceleration-step'); continue; }
          const sideOf = (kind: string) => { const s = segments.find((x) => x.kind === kind)!; return { ...(s.law ? { key: s.law } : {}), beta: s.beta, up: kind === 'rise' ? 1 : -1 }; };
          expect(join.class, `${join.from} to ${join.to}`).toBe(predicted(p, sideOf(join.from), sideOf(join.to)));
        }
        const fast = model.prepare({ ...p, camSpeed: 2 * w });
        if (!fast.ok) throw new Error('refused');
        fast.program.joins.forEach((join, i) => expect([join.after.v, join.after.a, join.after.j]).toEqual([2 * joins[i]!.after.v, 4 * joins[i]!.after.a, 8 * joins[i]!.after.j]));
      }
    });
  it('a return is the rise turned over, for every law and every stroke angle in whole degrees', () => {
    for (const key of model.LAWS)
      for (let angle = 10; angle <= 180; angle++) {
        const made = model.prepare(make(20, angle, 360 - 2 * angle, angle, key, key, 10));
        if (!made.ok) throw new Error('refused');
        for (let i = 0; i <= 20; i++) {
          const t = rad((angle * i) / 20), up = made.program.at(t), down = made.program.at(rad(360 - angle) + t, i === 20 ? 'before' : 'after'), upSide = i === 20 ? made.program.at(t, 'before') : up;
          expect(Math.abs(down.s - (0.02 - upSide.s))).toBeLessThanOrEqual(1e-12);
          for (const k of ['slope', 'slope2'] as const) expect(Math.abs(down[k] + upSide[k])).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(upSide[k])));
        }
      }
  });
  it('no number in a run or a position is anything but finite', () => {
    for (const [riseLaw, returnLaw] of pairs) {
      const p = make(20, 120, 0, 240, riseLaw, returnLaw, 200);
      expect(JSON.stringify([solved(p), ...grid.filter((_, i) => i % 100 === 0).map((t) => at(p, t))], (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'bad' : v))).not.toContain('"bad"');
    }
  });
});
