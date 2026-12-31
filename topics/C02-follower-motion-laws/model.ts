// C02 science: five unit laws, the rise-dwell-return-dwell program built from them, its joins, and the conversion to time at a constant cam
// speed. SI in, SI out. Laws, program, join rule and states: topic SSOT section 2. Closed form only. No React, no drawing.
// C03, C04 and C05 import this file, so its exported names are frozen once they do.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';

export const MODEL_ID = 'c02-motion-program';
export const MODEL_VERSION = '0.1.0-draft';
export const CONVENTION_ID = 'C-xy-ccw-v1';

const TWO_PI = 2 * Math.PI;
const rad = (deg: number) => (deg * Math.PI) / 180;
/** A cam speed in revolutions per minute, in rad/s. */
export const camSpeedFromRpm = (rpm: number): number => (rpm * TWO_PI) / 60;
/** Inclusive limits of the model domain (SSOT 2.6). The learner's fields are narrower. */
export const LIMITS = {
  lift_m: { min: 0.001, max: 0.1 },
  strokeAngle_rad: { min: rad(10), max: rad(340) },
  camSpeed_rad_s: { min: 0.1, max: 200 },
  /** How far the four angles may miss a whole turn. A dwell no larger than this is absent. */
  angleSum_rad: 1e-9,
} as const;
/** A cursor this close to a join is at the join (SSOT 2.9). */
const JOIN_TOLERANCE_RAD = 1e-12;
/** A step no larger than this part of the natural scale counts as none, so rounding never makes a false jump (SSOT 2.5). */
const STEP_TOLERANCE = 1e-9;

export const LAWS = ['uniform-velocity', 'simple-harmonic', 'uniform-acceleration', 'cycloidal', 'polynomial-345'] as const;
export type LawKey = (typeof LAWS)[number];
/** f and its first three derivatives in u. */
export type LawValues = readonly [f: number, f1: number, f2: number, f3: number];
export type Side = 'before' | 'after';

/** The exact values of f', f'' and f''' just inside the two ends of the unit stroke (SSOT 2.3). */
export const END_VALUES: Record<LawKey, readonly [readonly [number, number, number], readonly [number, number, number]]> = {
  'uniform-velocity': [[1, 0, 0], [1, 0, 0]],
  'simple-harmonic': [[0, Math.PI ** 2 / 2, 0], [0, -(Math.PI ** 2) / 2, 0]],
  'uniform-acceleration': [[0, 4, 0], [0, -4, 0]],
  cycloidal: [[0, 0, 4 * Math.PI ** 2], [0, 0, 4 * Math.PI ** 2]],
  'polynomial-345': [[0, 0, 60], [0, 0, 60]],
};

/** Where a largest value is reached on the open stroke: the values of u, or everywhere. An end value is a limit, not a point of the stroke. */
export type Where = readonly number[] | 'every';
export interface ShapeFactor { readonly value: number; readonly u: Where }
const at = (value: number, u: Where): ShapeFactor => ({ value, u });
const P345_PEAK = (3 - Math.sqrt(3)) / 6;
/** Largest |f'|, |f''| and finite |f'''| on the open stroke (SSOT 2.3). */
export const SHAPE_FACTORS: Record<LawKey, readonly [ShapeFactor, ShapeFactor, ShapeFactor]> = {
  'uniform-velocity': [at(1, 'every'), at(0, 'every'), at(0, 'every')],
  'simple-harmonic': [at(Math.PI / 2, [0.5]), at(Math.PI ** 2 / 2, [0, 1]), at(Math.PI ** 3 / 2, [0.5])],
  'uniform-acceleration': [at(2, [0.5]), at(4, 'every'), at(0, 'every')],
  cycloidal: [at(2, [0.5]), at(TWO_PI, [0.25, 0.75]), at(4 * Math.PI ** 2, [0, 0.5, 1])],
  'polynomial-345': [at(15 / 8, [0.5]), at(10 / Math.sqrt(3), [P345_PEAK, 1 - P345_PEAK]), at(60, [0, 1])],
};

/** The unit law at 0 <= u <= 1. `side` matters only at the middle of uniform acceleration, where f'' jumps. */
export function law(key: LawKey, u: number, side: Side = 'after'): LawValues {
  if (u <= 0) return [0, ...END_VALUES[key][0]];
  if (u >= 1) return [1, ...END_VALUES[key][1]];
  switch (key) {
    case 'uniform-velocity':
      return [u, 1, 0, 0];
    case 'simple-harmonic': {
      const c = Math.cos(Math.PI * u), s = Math.sin(Math.PI * u);
      return [(1 - c) / 2, (Math.PI / 2) * s, (Math.PI ** 2 / 2) * c, -(Math.PI ** 3 / 2) * s];
    }
    case 'uniform-acceleration':
      return u < 0.5 || (u === 0.5 && side === 'before') ? [2 * u * u, 4 * u, 4, 0] : [1 - 2 * (1 - u) ** 2, 4 * (1 - u), -4, 0];
    case 'cycloidal': {
      const c = Math.cos(TWO_PI * u), s = Math.sin(TWO_PI * u);
      return [u - s / TWO_PI, 1 - c, TWO_PI * s, 4 * Math.PI ** 2 * c];
    }
    case 'polynomial-345':
      return [u ** 3 * (10 - 15 * u + 6 * u * u), 30 * u * u * (1 - u) ** 2, 60 * u * (1 - u) * (1 - 2 * u), 60 * (1 - 6 * u + 6 * u * u)];
  }
}

/** Snapshot parameters, under the key names of SSOT 2.6. */
export interface MotionInput {
  readonly lift: number;
  readonly riseAngle: number;
  readonly topDwell: number;
  readonly returnAngle: number;
  readonly bottomDwell: number;
  readonly riseLaw: LawKey;
  readonly returnLaw: LawKey;
  /** rad/s */
  readonly camSpeed: number;
}
export const PRESET: MotionInput = Object.freeze({
  lift: 0.02, riseAngle: rad(120), topDwell: rad(60), returnAngle: rad(90), bottomDwell: rad(90),
  riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', camSpeed: camSpeedFromRpm(200),
});

export type SegmentKind = 'rise' | 'topDwell' | 'return' | 'bottomDwell';
export interface Segment {
  readonly kind: SegmentKind;
  /** Strokes only. */
  readonly law?: LawKey;
  readonly start: number;
  readonly end: number;
  /** The angle the segment takes, as entered. */
  readonly beta: number;
  /** Seconds: beta over the cam speed. */
  readonly duration: number;
}
export type JoinClass = 'velocity-step' | 'acceleration-step' | 'jerk-step' | 'smooth';
/** The program on one side of a join, in the cam angle and in time. */
export interface OneSide {
  readonly slope: number; readonly slope2: number; readonly slope3: number;
  readonly v: number; readonly a: number; readonly j: number;
}
export interface Join {
  readonly angle: number;
  readonly from: SegmentKind;
  readonly to: SegmentKind;
  readonly before: OneSide;
  readonly after: OneSide;
  /** After minus before. */
  readonly steps: OneSide;
  readonly class: JoinClass;
}
/** s and its derivatives in the cam angle, with the segment that owns the angle. */
export interface MotionAtAngle {
  readonly segment: Segment;
  readonly u?: number;
  readonly s: number; readonly slope: number; readonly slope2: number; readonly slope3: number;
}
/** A checked program. A consumer that asks at many angles prepares it once. */
export interface Program {
  readonly input: MotionInput;
  readonly segments: readonly Segment[];
  readonly joins: readonly Join[];
  /** At any angle. At a join `side` chooses the segment before or the segment that starts there (the default). */
  at(theta: number, side?: Side): MotionAtAngle;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const UNOPENABLE = 'This case cannot be opened. The preset is shown instead.';
const NUMBERS = ['lift', 'riseAngle', 'topDwell', 'returnAngle', 'bottomDwell', 'camSpeed'] as const;
const KEYS: readonly string[] = [...NUMBERS, 'riseLaw', 'returnLaw'];
const within = (x: number, { min, max }: { min: number; max: number }) => x >= min - 1e-12 && x <= max + 1e-12;

export type Validation = { ok: true; value: MotionInput } | { ok: false; diagnostics: Diagnostic[] };

/** Rejects missing, non-finite, unknown and out-of-range input. Every fault that can be told on its own is reported. */
export function validate(raw: unknown): Validation {
  const given = (typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const bad: Diagnostic[] = [];
  const missing = KEYS.filter((k) => given[k] === undefined), unknown = Object.keys(given).filter((k) => !KEYS.includes(k));
  if (missing.length) bad.push(note('missing-key', UNOPENABLE, ...missing));
  if (unknown.length) bad.push(note('unknown-key', UNOPENABLE, ...unknown));
  const nan = NUMBERS.filter((k) => given[k] !== undefined && !(typeof given[k] === 'number' && Number.isFinite(given[k])));
  if (nan.length) bad.push(note('not-a-number', 'Enter a number.', ...nan));
  const laws = (['riseLaw', 'returnLaw'] as const).filter((k) => given[k] !== undefined && !(LAWS as readonly unknown[]).includes(given[k]));
  if (laws.length) bad.push(note('unknown-law', UNOPENABLE, ...laws));

  const num = (k: (typeof NUMBERS)[number]) => (typeof given[k] === 'number' && Number.isFinite(given[k]) ? (given[k] as number) : undefined);
  const check = (k: (typeof NUMBERS)[number], range: { min: number; max: number }, code: string, message: string) => {
    const v = num(k);
    if (v !== undefined && !within(v, range)) bad.push(note(code, message, k));
  };
  check('lift', LIMITS.lift_m, 'lift-range', 'The lift must be from 1 to 100 mm.');
  check('riseAngle', LIMITS.strokeAngle_rad, 'rise-range', 'The angle of the rise must be from 10° to 340°.');
  check('returnAngle', LIMITS.strokeAngle_rad, 'return-range', 'The angle of the return must be from 10° to 340°.');
  if ((num('topDwell') ?? 0) < 0) bad.push(note('dwell-negative', 'The wait at the top cannot be less than 0°.', 'topDwell'));
  if ((num('bottomDwell') ?? 0) < 0) bad.push(note('dwell-negative', 'There is no room left for the wait at the bottom. Make the other three parts shorter.', 'bottomDwell'));
  check('camSpeed', LIMITS.camSpeed_rad_s, 'speed-range', 'The cam speed must be from 0.1 to 200 rad/s.');
  if (bad.length) return { ok: false, diagnostics: bad };

  const p = given as unknown as MotionInput, sum = p.riseAngle + p.topDwell + p.returnAngle + p.bottomDwell;
  if (Math.abs(sum - TWO_PI) > LIMITS.angleSum_rad)
    return { ok: false, diagnostics: [note('angles-sum', `The four parts of the turn must add up to 360°. They now add up to ${Number(((sum * 180) / Math.PI).toFixed(6))}°.`, 'riseAngle', 'topDwell', 'returnAngle', 'bottomDwell')] };
  return { ok: true, value: Object.fromEntries(KEYS.map((k) => [k, given[k]])) as unknown as MotionInput };
}

const wrap = (theta: number) => {
  const t = theta % TWO_PI;
  return (t < 0 ? t + TWO_PI : t) % TWO_PI + 0;
};
const cyclicGap = (a: number, b: number) => Math.min(wrap(a - b), wrap(b - a));

function segmentsOf(p: MotionInput): Segment[] {
  const parts: [SegmentKind, number, LawKey?][] = [
    ['rise', p.riseAngle, p.riseLaw], ['topDwell', p.topDwell], ['return', p.returnAngle, p.returnLaw], ['bottomDwell', p.bottomDwell],
  ];
  const out: Segment[] = [];
  let start = 0;
  for (const [kind, beta, key] of parts) {
    if (beta <= LIMITS.angleSum_rad) continue; // an absent dwell: its neighbours meet directly
    out.push({ kind, ...(key ? { law: key } : {}), start, end: start + beta, beta, duration: beta / p.camSpeed });
    start += beta;
  }
  const last = out.at(-1)!;
  out[out.length - 1] = { ...last, end: TWO_PI }; // the turn closes exactly
  return out;
}

/** s and its slopes on one segment at its own fraction u. A return is the rise turned over: s = h (1 - f). */
function onSegment(p: MotionInput, segment: Segment, u: number, side: Side): MotionAtAngle {
  const { kind, beta, law: key } = segment;
  if (!key) return { segment, s: kind === 'topDwell' ? p.lift : 0, slope: 0, slope2: 0, slope3: 0 };
  const [f, f1, f2, f3] = law(key, u, side), h = p.lift, up = kind === 'rise' ? 1 : -1;
  return {
    segment, u,
    s: h * (kind === 'rise' ? f : 1 - f),
    slope: (up * h * f1) / beta + 0, slope2: (up * h * f2) / beta ** 2 + 0, slope3: (up * h * f3) / beta ** 3 + 0, // + 0 turns -0 into 0
  };
}

function programOf(p: MotionInput): Program {
  const segments = segmentsOf(p), w = p.camSpeed, h = p.lift, shortest = Math.min(p.riseAngle, p.returnAngle);
  const rates = (m: MotionAtAngle): OneSide => ({ slope: m.slope, slope2: m.slope2, slope3: m.slope3, v: w * m.slope, a: w * w * m.slope2, j: w * w * w * m.slope3 });
  // Joins: the start of each segment (the seam at 0 is the first), and the middle of a uniform-acceleration stroke.
  const places = segments.flatMap((segment, i) => {
    const start = { angle: segment.start, prior: segments[(i + segments.length - 1) % segments.length]!, uBefore: 1, next: segment, uAfter: 0 };
    return segment.law === 'uniform-acceleration' ? [start, { angle: segment.start + segment.beta / 2, prior: segment, uBefore: 0.5, next: segment, uAfter: 0.5 }] : [start];
  });
  const joins: Join[] = places.map(({ angle, prior, uBefore, next, uAfter }) => {
    const before = rates(onSegment(p, prior, uBefore, 'before')), after = rates(onSegment(p, next, uAfter, 'after'));
    const steps = Object.fromEntries((Object.keys(before) as (keyof OneSide)[]).map((k) => [k, after[k] - before[k] + 0])) as unknown as OneSide;
    const jumps = (size: number, order: number) => Math.abs(size) > (STEP_TOLERANCE * h) / shortest ** order;
    const kind: JoinClass = jumps(steps.slope, 1) ? 'velocity-step' : jumps(steps.slope2, 2) ? 'acceleration-step' : jumps(steps.slope3, 3) ? 'jerk-step' : 'smooth';
    return { angle, from: prior.kind, to: next.kind, before, after, steps, class: kind };
  });
  const joinAt = (theta: number) => places.find((j) => cyclicGap(theta, j.angle) <= JOIN_TOLERANCE_RAD);
  return {
    input: p, segments, joins,
    at(theta, side = 'after') {
      const join = joinAt(theta);
      if (join) return side === 'before' ? onSegment(p, join.prior, join.uBefore, side) : onSegment(p, join.next, join.uAfter, side);
      const t = wrap(theta), segment = [...segments].reverse().find((s) => s.start <= t) ?? segments[0]!;
      return onSegment(p, segment, (t - segment.start) / segment.beta, side);
    },
  };
}

export function prepare(raw: unknown): { ok: true; program: Program } | { ok: false; diagnostics: Diagnostic[] } {
  const v = validate(raw);
  return v.ok ? { ok: true, program: programOf(v.value) } : v;
}

export interface StrokePeaks {
  readonly stroke: 'rise' | 'return';
  readonly law: LawKey;
  readonly duration: number;
  /** The stroke's sizes h/T, h/T² and h/T³, which every law multiplies by its own factors. */
  readonly scales: readonly [number, number, number];
  /** Largest sizes: velocity, acceleration, and the largest jerk that is finite. */
  readonly velocity: number; readonly acceleration: number; readonly jerk: number;
  /** The cam angles where each is reached, or every angle of the stroke. */
  readonly velocityAt: Where; readonly accelerationAt: Where; readonly jerkAt: Where;
}
export type MotionEvent = { readonly angle: number; readonly kind: JoinClass | 'seam' };
export interface MotionData {
  readonly segments: readonly Segment[];
  readonly turnTime: number;
  readonly strokePeaks: readonly StrokePeaks[];
  readonly joins: readonly Join[];
  readonly events: readonly MotionEvent[];
}

function peaksOf({ input, segments }: Program): StrokePeaks[] {
  return segments.filter((s) => s.law).map((s) => {
    const key = s.law!, [v, a, j] = SHAPE_FACTORS[key], T = s.duration, h = input.lift;
    const angles = (u: Where): Where => (u === 'every' ? u : u.map((x) => s.start + x * s.beta));
    return {
      stroke: s.kind as 'rise' | 'return', law: key, duration: T, scales: [h / T, h / T ** 2, h / T ** 3],
      velocity: (h / T) * v.value, acceleration: (h / T ** 2) * a.value, jerk: (h / T ** 3) * j.value,
      velocityAt: angles(v.u), accelerationAt: angles(a.u), jerkAt: angles(j.u),
    };
  });
}

/** `event-limited` when a velocity or an acceleration jumps somewhere, because a quantity above it is then not a finite number. */
export function solve(input: MotionInput): Outcome<MotionData> {
  const made = prepare(input);
  if (!made.ok) return { status: 'invalid-input', diagnostics: made.diagnostics };
  const { program } = made, { joins } = program;
  return {
    status: joins.some((j) => j.class === 'velocity-step' || j.class === 'acceleration-step') ? 'event-limited' : 'valid',
    diagnostics: [],
    data: {
      segments: program.segments,
      turnTime: TWO_PI / program.input.camSpeed,
      strokePeaks: peaksOf(program),
      joins,
      events: [...joins.map((j) => ({ angle: j.angle, kind: j.class })), { angle: TWO_PI, kind: 'seam' as const }],
    },
  };
}

export interface MotionPosition {
  readonly segment: SegmentKind;
  /** Strokes only. */
  readonly u?: number;
  readonly time: number;
  readonly displacement: Numeric;
  readonly slope: Numeric; readonly slope2: Numeric; readonly slope3: Numeric;
  readonly velocity: Numeric; readonly acceleration: Numeric; readonly jerk: Numeric;
  /** Present at a join: its class, the values on both sides and the steps. */
  readonly atJoin?: Pick<Join, 'class' | 'before' | 'after' | 'steps'>;
  /** The program divided by its lift: the same for every lift. */
  readonly shape: number; readonly shapeSlope: number; readonly shapeSlope2: number; readonly shapeSlope3: number;
}

const value = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
const singular = (unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status: 'singular', reason });

/** The follower at one cam angle from 0 to one turn. A quantity that is not a finite number is `singular`, never a number. */
export function query(input: MotionInput, theta: number): Outcome<MotionPosition> {
  const made = prepare(input);
  if (!made.ok) return { status: 'invalid-input', diagnostics: made.diagnostics };
  if (!(theta >= 0 && theta <= TWO_PI)) return { status: 'unsupported', diagnostics: [note('angle-out-of-range', 'The cam angle must be from 0° to 360°.', 'theta')] };
  const { program } = made, p = program.input, now = program.at(theta), t = wrap(theta), w = p.camSpeed;
  const join = program.joins.find((j) => cyclicGap(t, j.angle) <= JOIN_TOLERANCE_RAD);
  const velocityJumps = join?.class === 'velocity-step', accelerationJumps = join?.class === 'acceleration-step';
  const second = (x: number, unit: string) => (velocityJumps ? singular(unit, 'the velocity jumps here') : value(x, unit));
  const third = (x: number, unit: string) => (accelerationJumps ? singular(unit, 'the acceleration jumps here') : second(x, unit));
  const h = p.lift;
  return {
    status: velocityJumps || accelerationJumps ? 'event-limited' : 'valid',
    diagnostics: [],
    data: {
      segment: now.segment.kind,
      ...(now.u === undefined ? {} : { u: now.u }),
      time: t / w,
      displacement: value(now.s, 'm'),
      slope: value(now.slope, 'm'),
      slope2: second(now.slope2, 'm'),
      slope3: third(now.slope3, 'm'),
      velocity: value(w * now.slope, 'm/s'),
      acceleration: second(w * w * now.slope2, 'm/s2'),
      jerk: third(w * w * w * now.slope3, 'm/s3'),
      ...(join ? { atJoin: { class: join.class, before: join.before, after: join.after, steps: join.steps } } : {}),
      shape: now.s / h, shapeSlope: now.slope / h, shapeSlope2: now.slope2 / h, shapeSlope3: now.slope3 / h,
    },
  };
}
