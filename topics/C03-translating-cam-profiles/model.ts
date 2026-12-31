// C03 science: the pitch curve of a translating follower by inversion, the cam profile for a knife edge, a roller and a flat face, the pressure
// angle, and where a profile turns back on itself. SI in, SI out, anticlockwise positive. Equations (1) to (9) and states: topic SSOT
// section 2. The motion program belongs to C02 and is queried, never derived again. No React, no drawing. C05 imports this file.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { prepare as prepareMotion } from '../C02-follower-motion-laws/model';
import type { MotionInput, Program, Segment, Side } from '../C02-follower-motion-laws/model';

export const MODEL_ID = 'c03-translating-cam';
export const MODEL_VERSION = '0.1.0-draft';
export const CONVENTION_ID = 'C-xy-ccw-v1';
/** Inclusive limits of the model domain (SSOT 2.6). The learner's fields are narrower. */
export const LIMITS = {
  baseRadius: { min: 0.005, max: 0.2 },
  rollerRadius: { min: 0.001, max: 0.1 },
  offset: { min: -0.1, max: 0.1 },
} as const;
export const FOLLOWERS = ['knife-edge', 'roller', 'flat-face'] as const;
export type Follower = (typeof FOLLOWERS)[number];

export interface CamInput {
  readonly program: MotionInput;
  readonly follower: Follower;
  readonly baseRadius: number;
  /** Present with a roller only. */
  readonly rollerRadius?: number;
  /** The follower's line, plus to the right of the cam centre. */
  readonly offset: number;
}

export type Vec = readonly [number, number];
const TWO_PI = 2 * Math.PI;
const JOIN_TOLERANCE_RAD = 1e-12;

// Equations. Each takes checked numbers.
/** (1): a ground point, seen in the cam's own axes at cam angle theta (turned clockwise). */
export const toCam = ([x, y]: Vec, theta: number): Vec => [x * Math.cos(theta) + y * Math.sin(theta), -x * Math.sin(theta) + y * Math.cos(theta)];
/** The reverse: a cam point, seen in the ground axes. */
export const toGround = ([x, y]: Vec, theta: number): Vec => [x * Math.cos(theta) - y * Math.sin(theta), x * Math.sin(theta) + y * Math.cos(theta)];
/** (3): the pitch curve's tangent written in ground axes. `d` is the start height, `e` the offset. */
export const pitchTangent = (d: number, e: number, s: number, s1: number): Vec => [d + s, s1 - e];
/** (4), counter-clockwise from the line of travel: positive leans left. */
export const pressureAngle = (d: number, e: number, s: number, s1: number): number => Math.atan2(s1 - e, d + s);
/** The roller's radius straight in from its centre, against the outward normal of the pitch curve there, of any length. */
export function rollerInside([x, y]: Vec, [nx, ny]: Vec, Rr: number): Vec {
  const size = Math.hypot(ny, nx) || 1;
  return [x - (Rr * nx) / size, y - (Rr * ny) / size];
}
/** (5): where a roller centred at (e, d + s) touches the cam, in ground axes. */
export const rollerContact = (d: number, e: number, s: number, s1: number, Rr: number): Vec => rollerInside([e, d + s], [e - s1, d + s], Rr);
/** (7): where a flat face touches the cam, in ground axes. */
export const flatContact = (Rb: number, s: number, s1: number): Vec => [s1, Rb + s];

/**
 * A roller on a follower whose line passes through the cam centre, from one position and slope and no motion program: the height of its
 * centre, the normal's length, and where it touches the cam in the ground axes with that point's distance from the centre.
 */
export function rollerTouch(Rb: number, Rr: number, s: number, s1: number): { readonly height: number; readonly normalLength: number; readonly contact: Vec; readonly contactRadius: number } {
  const d = Rb + Rr, contact = rollerContact(d, 0, s, s1, Rr);
  return { height: d + s, normalLength: Math.hypot(d + s, s1), contact, contactRadius: Math.hypot(...contact) };
}

// The learner's own construction (SSOT 3.7, steps K5 and K6): the cam that the rules above give for a pitch curve known only at the
// points placed on the station lines. Lengths are in whatever one unit the points are given in; station directions are clockwise from +y.
export interface Placed { readonly thetaDeg: number; readonly point: Vec }
const stationLine = (thetaDeg: number): Vec => { const a = (thetaDeg * Math.PI) / 180; return [Math.sin(a), Math.cos(a)]; };
/** A smooth closed curve through points taken in order round the centre, for the learner’s own pitch curve. */
export function throughPoints(points: readonly Vec[], perSpan = 8): readonly Vec[] {
  const n = points.length;
  if (n < 3) return points;
  const out: Vec[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i + n - 1) % n]!, p1 = points[i]!, p2 = points[(i + 1) % n]!, p3 = points[(i + 2) % n]!;
    for (let k = 0; k < perSpan; k++) {
      const u = k / perSpan, u2 = u * u, u3 = u2 * u;
      const at = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u3);
      out.push([at(0), at(1)]);
    }
  }
  out.push(out[0]!);
  return out;
}
/** The face of a flat follower through a placed point, at right angles to its station line, `half` either side. */
export function faceThrough(p: Placed, half: number): readonly [Vec, Vec] {
  const [x, y] = stationLine(p.thetaDeg), [px, py] = p.point;
  return [[px - y * half, py + x * half], [px + y * half, py - x * half]];
}
/** (7) for a face known by its height h along its station line and that height's slope per radian: where the faces touch the cam, in the cam's axes. */
export const faceEnvelope = (h: number, slope: number, theta: number): Vec => toCam(flatContact(0, h, slope), theta);
/**
 * The curve through the points (knife edge), inside the roller circles about them, or touching the faces through them. `marks` are in
 * station order. Between two stations the height of the face, or the pitch curve, is carried smoothly through the neighbouring points.
 */
export function camFromPoints(follower: Follower, rollerRadius: number, marks: readonly Placed[]): readonly Vec[] {
  const n = marks.length;
  if (n < 3) return [];
  if (follower === 'flat-face') {
    const h = marks.map((m) => { const [x, y] = stationLine(m.thetaDeg); return x * m.point[0] + y * m.point[1]; });
    const t = (i: number) => ((marks[((i % n) + n) % n]!.thetaDeg + 360 * Math.floor(i / n)) * Math.PI) / 180, at = (i: number) => h[((i % n) + n) % n]!;
    const slope = (i: number) => (at(i + 1) - at(i - 1)) / (t(i + 1) - t(i - 1));
    const out: Vec[] = [];
    for (let i = 0; i < n; i++) {
      const span = t(i + 1) - t(i);
      for (let k = 0; k < 12; k++) {
        const u = k / 12, u2 = u * u, u3 = u2 * u;
        const value = (2 * u3 - 3 * u2 + 1) * at(i) + (u3 - 2 * u2 + u) * span * slope(i) + (3 * u2 - 2 * u3) * at(i + 1) + (u3 - u2) * span * slope(i + 1);
        const rate = ((6 * u2 - 6 * u) * at(i) + (6 * u - 6 * u2) * at(i + 1)) / span + (3 * u2 - 4 * u + 1) * slope(i) + (3 * u2 - 2 * u) * slope(i + 1);
        out.push(faceEnvelope(value, rate, t(i) + u * span));
      }
    }
    out.push(out[0]!);
    return out;
  }
  const curve = throughPoints(marks.map((m) => m.point), 16);
  if (follower !== 'roller') return curve;
  const ring = curve.slice(0, -1), m = ring.length;
  const out = ring.map((p, i) => {
    const a = ring[(i + m - 1) % m]!, b = ring[(i + 1) % m]!;
    // The normal of the curve here, turned to point away from the cam centre.
    const nx = a[1] - b[1], ny = b[0] - a[0], away = nx * p[0] + ny * p[1] > 0 ? 1 : -1;
    return rollerInside(p, [away * nx, away * ny], rollerRadius);
  });
  out.push(out[0]!);
  return out;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const UNOPENABLE = 'This case cannot be opened. The preset is shown instead.';
const KEYS: readonly string[] = ['program', 'follower', 'baseRadius', 'rollerRadius', 'offset'];
const within = (x: number, { min, max }: { min: number; max: number }) => x >= min - 1e-12 && x <= max + 1e-12;
const mm2 = (m: number) => (1000 * m).toFixed(2);
const degrees = (theta: number) => ((theta * 180) / Math.PI).toFixed(1);

type Refusal = { ok: false; status: 'invalid-input' | 'unsupported'; diagnostics: Diagnostic[] };
type Checked = { ok: true; value: CamInput; motion: Program };

function check(raw: unknown): Checked | Refusal {
  const bad = (...diagnostics: Diagnostic[]): Refusal => ({ ok: false, status: 'invalid-input', diagnostics });
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return bad(note('missing-key', UNOPENABLE, ...KEYS));
  const given = raw as Record<string, unknown>;
  const unknown = Object.keys(given).filter((k) => !KEYS.includes(k));
  if (unknown.length) return bad(note('unknown-key', UNOPENABLE, ...unknown));
  const missing = ['program', 'follower', 'baseRadius', 'offset'].filter((k) => given[k] === undefined);
  if (missing.length) return bad(note('missing-key', UNOPENABLE, ...missing));
  const follower = given.follower;
  if (!(FOLLOWERS as readonly unknown[]).includes(follower)) return bad(note('unknown-follower', UNOPENABLE, 'follower'));
  const roller = follower === 'roller';
  if (roller && given.rollerRadius === undefined) return bad(note('missing-key', UNOPENABLE, 'rollerRadius'));
  if (!roller && given.rollerRadius !== undefined) return bad(note('unknown-key', UNOPENABLE, 'rollerRadius'));

  const numbers = ['baseRadius', 'offset', ...(roller ? ['rollerRadius'] : [])];
  const nan = numbers.filter((k) => !(typeof given[k] === 'number' && Number.isFinite(given[k])));
  if (nan.length) return bad(note('not-a-number', 'Enter a number.', ...nan));
  const p = given as unknown as CamInput, faults: Diagnostic[] = [];
  if (!within(p.baseRadius, LIMITS.baseRadius)) faults.push(note('base-range', 'The base circle radius must be from 5 to 200 mm.', 'baseRadius'));
  if (roller && !within(p.rollerRadius!, LIMITS.rollerRadius)) faults.push(note('roller-range', 'The roller radius must be from 1 to 100 mm.', 'rollerRadius'));
  if (!within(p.offset, LIMITS.offset)) faults.push(note('offset-range', "The follower's line can be at most 100 mm to either side of the cam centre.", 'offset'));
  const motion = prepareMotion(p.program);
  if (!motion.ok) faults.push(...motion.diagnostics.map((d) => ({ ...d, fields: d.fields.map((f) => `program.${f}`) })));
  if (faults.length || !motion.ok) return bad(...faults);

  const prime = p.baseRadius + (p.rollerRadius ?? 0);
  if (p.follower !== 'flat-face' && Math.abs(p.offset) >= prime - 1e-12)
    return bad(note('offset-too-large', `The follower's line must cross the prime circle. Move it less than ${mm2(prime)} mm from the cam centre.`, 'offset'));
  const { riseLaw, returnLaw } = motion.program.input;
  if (p.follower !== 'knife-edge' && (riseLaw === 'uniform-velocity' || returnLaw === 'uniform-velocity'))
    return {
      ok: false, status: 'unsupported',
      diagnostics: [note('velocity-step-needs-knife-edge', 'Uniform velocity makes the speed change suddenly at the ends of the stroke, so the pitch curve has corners. Here it can be used with a knife edge only. Choose another law, or a knife edge.', 'program', 'follower')],
    };
  const value: CamInput = { program: motion.program.input, follower: p.follower, baseRadius: p.baseRadius, offset: p.offset, ...(roller ? { rollerRadius: p.rollerRadius! } : {}) };
  return { ok: true, value, motion: motion.program };
}

export function validate(raw: unknown): { ok: true; value: CamInput } | Refusal {
  const c = check(raw);
  return c.ok ? { ok: true, value: c.value } : c;
}

/** Everything the cam has at one cam angle, on one side of a join. */
export interface CamPoint {
  readonly angle: number;
  readonly s: number; readonly slope: number; readonly slope2: number; readonly slope3: number;
  /** T in the ground axes and P in the cam's axes. */
  readonly tracePoint: Vec; readonly pitchPoint: Vec; readonly pitchRadius: number;
  /** The length of the pitch curve's normal from the trace point to the line through the centre at right angles to the follower's line. */
  readonly normalLength: number;
  /** The angle of the touching point, seen from the cam centre, clockwise from the upward direction in the ground axes. */
  readonly touchAngle: number;
  /** 0 for a flat face. */
  readonly pressureAngle: number;
  /** dphi/dtheta of the pitch curve. */
  readonly pressureAngleRate: number;
  /** In the cam's axes, and its distance from the centre. */
  readonly profilePoint: Vec; readonly profileRadius: number;
  /** sigma: how fast the touching point moves along the cam, m per radian. */
  readonly travelRate: number;
  /** Radius of curvature of the pitch curve, or null where it is not convex. */
  readonly pitchCurveRadius: number | null;
  /** Flat face only. */
  readonly contactOffset?: number; readonly flatRadius?: number;
}

export interface Cam {
  readonly input: CamInput;
  readonly motion: Program;
  readonly primeRadius: number;
  readonly startHeight: number;
  /** The angles where one smooth piece ends and the next begins, from 0. */
  readonly joins: readonly number[];
  at(theta: number, side?: Side): CamPoint;
}

function camOf(input: CamInput, motion: Program): Cam {
  const { follower, baseRadius: Rb, offset: e } = input, Rr = input.rollerRadius ?? 0, flat = follower === 'flat-face';
  const primeRadius = Rb + Rr, d = flat ? Rb : Math.sqrt(primeRadius * primeRadius - e * e);
  return {
    input, motion, primeRadius, startHeight: d,
    joins: motion.joins.map((j) => j.angle),
    at(theta, side = 'after') {
      const { s, slope, slope2, slope3 } = motion.at(theta, side);
      const trace: Vec = [e, d + s], V = pitchTangent(d, e, s, slope), V2 = V[0] * V[0] + V[1] * V[1], size = Math.sqrt(V2);
      const rate = (V[0] * slope2 - V[1] * slope) / V2;
      const ground: Vec = flat ? flatContact(Rb, s, slope) : follower === 'roller' ? rollerContact(d, e, s, slope, Rr) : trace;
      const profile = toCam(ground, theta), pitch = toCam(trace, theta);
      return {
        angle: theta, s, slope, slope2, slope3,
        tracePoint: trace, pitchPoint: pitch, pitchRadius: Math.hypot(...pitch),
        normalLength: size, touchAngle: Math.atan2(ground[0], ground[1]) + 0,
        pressureAngle: flat ? 0 : pressureAngle(d, e, s, slope) + 0,
        pressureAngleRate: rate,
        profilePoint: [profile[0] + 0, profile[1] + 0], profileRadius: Math.hypot(...profile),
        travelRate: flat ? Rb + s + slope2 : size + (follower === 'roller' ? Rr * (rate - 1) : 0),
        pitchCurveRadius: 1 - rate > 1e-12 ? size / (1 - rate) : null,
        ...(flat ? { contactOffset: slope - e, flatRadius: Rb + s + slope2 } : {}),
      };
    },
  };
}

export function prepare(raw: unknown): { ok: true; cam: Cam } | Refusal {
  const c = check(raw);
  return c.ok ? { ok: true, cam: camOf(c.value, c.motion) } : c;
}

// Searches. Each smooth piece lies between two joins; its ends are read from inside it.
type Sample = (theta: number, side: Side) => number;
const piecesOf = (cam: Cam): [number, number][] => cam.joins.map((a, i) => [a, cam.joins[i + 1] ?? TWO_PI]);
const sideAt = (theta: number, b: number): Side => (theta >= b - JOIN_TOLERANCE_RAD ? 'before' : 'after');

/** The angle where `inside` changes, by 80 bisections. */
function bisect(inside: (theta: number) => boolean, lo: number, hi: number): number {
  const start = inside(lo);
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (inside(mid) === start) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
/** Roots of f on one piece, from a scan of `n` steps. */
function roots(f: Sample, [a, b]: readonly [number, number], n = 400): number[] {
  const out: number[] = [], value = (t: number) => f(t, sideAt(t, b));
  let t0 = a, v0 = value(a);
  for (let i = 1; i <= n; i++) {
    const t1 = i === n ? b : a + ((b - a) * i) / n, v1 = value(t1);
    if ((v0 < 0 && v1 > 0) || (v0 > 0 && v1 < 0)) out.push(bisect((t) => value(t) < 0, t0, t1));
    else if (v1 === 0 && v0 !== 0 && i < n) out.push(t1);
    t0 = t1; v0 = v1;
  }
  return out;
}
interface Extreme { readonly value: number; readonly angle: number; readonly side: Side }
/** The smallest value over the turn: at a piece end, or where the slope passes through zero inside a piece. The first of equal values wins. */
function smallest(cam: Cam, value: (p: CamPoint) => number | null, slope: (p: CamPoint) => number, tolerance: number, pieces = piecesOf(cam)): Extreme | null {
  let best: Extreme | null = null;
  for (const piece of pieces) {
    const [a, b] = piece;
    const inner = roots((t, side) => slope(cam.at(t, side)), piece);
    for (const angle of [a, ...inner, b]) {
      const side: Side = angle === b ? 'before' : 'after', v = value(cam.at(angle, side));
      if (v !== null && (best === null || v < best.value - tolerance)) best = { value: v, angle, side };
    }
  }
  return best;
}

/** d/dtheta of |V| and of dphi/dtheta, from C02's third derivative. */
function derivatives(cam: Cam, p: CamPoint) {
  const [vx, vy] = pitchTangent(cam.startHeight, cam.input.offset, p.s, p.slope), V2 = vx * vx + vy * vy;
  const sizeSlope = (vx * p.slope + vy * p.slope2) / Math.sqrt(V2);
  const top = vx * p.slope2 - vy * p.slope, topSlope = vx * p.slope3 - vy * p.slope2;
  return { size: Math.sqrt(V2), sizeSlope, rateSlope: (topSlope * V2 - top * 2 * (vx * p.slope + vy * p.slope2)) / (V2 * V2) };
}
const travelSlope = (cam: Cam) => (p: CamPoint) => {
  if (cam.input.follower === 'flat-face') return p.slope + p.slope3;
  const g = derivatives(cam, p);
  return g.sizeSlope + (cam.input.rollerRadius ?? 0) * g.rateSlope;
};

export interface TurnBack { readonly verdict: Verdict; readonly turnBackIntervals: readonly (readonly [number, number])[]; readonly leastTravelRate: number; readonly leastTravelRateAt: number }
export type Verdict = 'follows' | 'sharp-point' | 'turns-back';

/** Lengths within this are equal: 1e-9 of the natural length of the case (SSOT 2.9). */
const tolerance = (cam: Cam) => 1e-9 * ((cam.input.follower === 'flat-face' ? cam.input.baseRadius : cam.primeRadius) + cam.input.program.lift);

/** The least travel rate over the turn and where it is: the part of the verdict that a search over many cams needs. */
export const leastTravelRate = (cam: Cam): { readonly value: number; readonly angle: number } => smallest(cam, (p) => p.travelRate, travelSlope(cam), tolerance(cam) * 1e-3)!;

export function profileVerdict(cam: Cam): TurnBack {
  const tol = tolerance(cam), least = leastTravelRate(cam);
  const intervals: [number, number][] = [];
  for (const piece of piecesOf(cam)) {
    const [a, b] = piece, back = (t: number) => cam.at(t, sideAt(t, b)).travelRate < -tol;
    // 2000 samples, plus the turning points, so that a narrow dip between two samples is not missed.
    const samples = [...Array.from({ length: 2001 }, (_, i) => (i === 2000 ? b : a + ((b - a) * i) / 2000)), ...roots((t, side) => travelSlope(cam)(cam.at(t, side)), piece)].sort((x, y) => x - y);
    let open: number | null = back(a) ? a : null;
    for (let i = 1; i < samples.length; i++) {
      const t0 = samples[i - 1]!, t1 = samples[i]!;
      if (open === null && back(t1)) open = bisect(back, t0, t1);
      else if (open !== null && !back(t1)) { intervals.push([open, bisect(back, t0, t1)]); open = null; }
    }
    if (open !== null) intervals.push([open, b]);
  }
  const merged: [number, number][] = [];
  for (const [a, b] of intervals) {
    const last = merged.at(-1);
    if (last && a - last[1] <= JOIN_TOLERANCE_RAD) last[1] = b;
    else merged.push([a, b]);
  }
  return {
    verdict: merged.length ? 'turns-back' : least.value <= tol ? 'sharp-point' : 'follows',
    turnBackIntervals: merged, leastTravelRate: least.value, leastTravelRateAt: least.angle,
  };
}

export interface PressurePeak {
  readonly stroke: 'rise' | 'return';
  readonly size: number; readonly camAngle: number; readonly signed: number;
  readonly side: 'left' | 'right' | 'none';
}
function peakOn(cam: Cam, segment: Segment): PressurePeak {
  const top = (t: number, side: Side) => { const p = cam.at(t, side); return (cam.startHeight + p.s) * p.slope2 - (p.slope - cam.input.offset) * p.slope; };
  let best: { angle: number; value: number } | null = null;
  for (const piece of piecesOf(cam)) {
    const [a, b] = piece;
    if (a < segment.start - JOIN_TOLERANCE_RAD || b > segment.end + JOIN_TOLERANCE_RAD) continue;
    for (const angle of [a, ...roots(top, piece), b]) {
      const value = cam.at(angle, angle === b ? 'before' : 'after').pressureAngle;
      if (best === null || Math.abs(value) > Math.abs(best.value) + 1e-12) best = { angle, value };
    }
  }
  const { angle, value } = best!;
  return { stroke: segment.kind as 'rise' | 'return', size: Math.abs(value), camAngle: angle, signed: value, side: value > 0 ? 'left' : value < 0 ? 'right' : 'none' };
}

/** The largest pressure angle of each stroke. Knife edge and roller. */
export const pressurePeaks = (cam: Cam): PressurePeak[] => cam.motion.segments.filter((s) => s.law).map((s) => peakOn(cam, s));

export interface FlatFace {
  /** The furthest right and left the touching point goes, measured from the follower's line (plus to the right). */
  readonly furthestRight: { readonly offset: number; readonly angle: number };
  readonly furthestLeft: { readonly offset: number; readonly angle: number };
  readonly faceWidth: number;
  readonly leastRadius: number; readonly leastRadiusAt: number;
  readonly flatFaceBaseLimit: number;
}
function flatFaceOf(cam: Cam): FlatFace {
  const tol = tolerance(cam) * 1e-3;
  const right = smallest(cam, (p) => -p.slope, (p) => -p.slope2, tol)!, left = smallest(cam, (p) => p.slope, (p) => p.slope2, tol)!;
  const least = smallest(cam, (p) => p.flatRadius!, (p) => p.slope + p.slope3, tol)!;
  const e = cam.input.offset;
  return {
    furthestRight: { offset: -right.value - e, angle: right.angle },
    furthestLeft: { offset: left.value - e, angle: left.angle },
    faceWidth: -right.value - left.value,
    leastRadius: least.value, leastRadiusAt: least.angle,
    flatFaceBaseLimit: Math.max(0, cam.input.baseRadius - least.value) + 0,
  };
}

export interface HeldOff { readonly from: number; readonly to: number; readonly largest: number; readonly at: number }
/**
 * For a flat face on a cam that turns back on itself: where a face resting on the drawn curve is held above its intended height, by how much at
 * most and at which cam angle. It describes the drawn curve, not a cam that could be made. Empty when the face can follow.
 */
export function flatFaceHeldOff(cam: Cam): HeldOff[] {
  const turns = cam.input.follower === 'flat-face' ? profileVerdict(cam).turnBackIntervals : [];
  if (!turns.length) return [];
  // The face rests on the highest point of the curve: a corner (an end of a turned-back part) or a point of tangency.
  const points = [...turns.flat(), ...Array.from({ length: 3600 }, (_, i) => (i * TWO_PI) / 3600)].map((t) => cam.at(t).profilePoint);
  const held = (theta: number) => {
    const c = Math.cos(theta), s = Math.sin(theta);
    let top = -Infinity;
    for (const [x, y] of points) if (x * s + y * c > top) top = x * s + y * c;
    return Math.max(0, top - cam.input.baseRadius - cam.motion.at(theta, 'after').s);
  };
  const off = (theta: number) => held(theta) > 1e-14, N = 720, step = TWO_PI / N, angles = Array.from({ length: N + 1 }, (_, i) => i * step), values = angles.map(held);
  const out: HeldOff[] = [];
  for (let i = 0; i <= N; i++) {
    if (!(values[i]! > 1e-14)) continue;
    let j = i, peak = i;
    while (j + 1 <= N && values[j + 1]! > 1e-14) { j++; if (values[j]! > values[peak]!) peak = j; }
    const from = i === 0 ? 0 : bisect(off, angles[i - 1]!, angles[i]!), to = j === N ? TWO_PI : bisect(off, angles[j]!, angles[j + 1]!);
    // The largest value lies within one step of the largest sample: narrow it by thirds.
    let lo = Math.max(from, angles[peak]! - step), hi = Math.min(to, angles[peak]! + step);
    for (let k = 0; k < 90; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (held(a) < held(b)) lo = a; else hi = b; }
    const at = (lo + hi) / 2;
    out.push({ from, to, largest: held(at), at });
    i = j;
  }
  return out;
}

export interface LeastRadius { readonly radius: number; readonly camAngle: number; readonly camRadiusThere: number }
const radiusSlope = (cam: Cam) => (p: CamPoint) => { const g = derivatives(cam, p); return g.sizeSlope * (1 - p.pressureAngleRate) + g.size * g.rateSlope; };
const leastRadiusOf = (cam: Cam, least: Extreme): LeastRadius => ({ radius: least.value, camAngle: least.angle, camRadiusThere: least.value - (cam.input.rollerRadius ?? 0) });
export const leastPitchCurveRadius = (cam: Cam): LeastRadius => leastRadiusOf(cam, smallest(cam, (p) => p.pitchCurveRadius, radiusSlope(cam), tolerance(cam) * 1e-3)!);

/** The same on one stroke alone, both of its ends included; null where the stroke has no convex part. */
export function leastPitchCurveRadiusOn(cam: Cam, stroke: 'rise' | 'return'): LeastRadius | null {
  const segment = cam.motion.segments.find((s) => s.kind === stroke)!;
  const pieces = piecesOf(cam).filter(([a, b]) => a >= segment.start - JOIN_TOLERANCE_RAD && b <= segment.end + JOIN_TOLERANCE_RAD);
  const least = smallest(cam, (p) => p.pitchCurveRadius, radiusSlope(cam), tolerance(cam) * 1e-3, pieces);
  return least && leastRadiusOf(cam, least);
}

export interface Station {
  readonly angle: number;
  /** At a join there is one row for each side. */
  readonly side?: Side;
  readonly s: number; readonly tracePoint: Vec; readonly pitchPoint: Vec; readonly pitchRadius: number;
  readonly pressureAngle: number; readonly profilePoint: Vec; readonly profileRadius: number;
}
export interface CamData {
  readonly primeRadius: number;
  readonly startHeight: number;
  readonly stations: readonly Station[];
  /** Knife edge and roller. */
  readonly pressurePeaks?: readonly PressurePeak[];
  readonly dwellPressureAngles?: { readonly low: number; readonly high: number };
  /** Flat face only. */
  readonly flatFace?: FlatFace;
  readonly profileVerdict: TurnBack;
  /** Knife edge and roller, unless the pitch curve has corners. */
  readonly leastPitchCurveRadius?: LeastRadius;
  readonly leastPitchCurveRadiusOmitted?: 'velocity-step-corner';
}

function stationsOf(cam: Cam): Station[] {
  const angles = [...Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6), ...cam.joins].sort((a, b) => a - b)
    .filter((a, i, all) => i === 0 || a - all[i - 1]! > 1e-9);
  return angles.flatMap((angle) => {
    const join = cam.joins.find((j) => Math.abs(j - angle) <= 1e-9);
    const row = (side?: Side): Station => {
      const p = cam.at(join ?? angle, side);
      return {
        angle: join ?? angle, ...(side ? { side } : {}), s: p.s, tracePoint: p.tracePoint, pitchPoint: p.pitchPoint, pitchRadius: p.pitchRadius,
        pressureAngle: p.pressureAngle, profilePoint: p.profilePoint, profileRadius: p.profileRadius,
      };
    };
    return join === undefined ? [row()] : [row('before'), row('after')];
  });
}

function verdictNote(cam: Cam, v: TurnBack): Diagnostic[] {
  if (v.verdict === 'follows') return [];
  if (v.verdict === 'sharp-point')
    return [note('sharp-point', `The cam comes to a sharp point at ${degrees(v.leastTravelRateAt)}°. The follower can still follow it, but only just.`, 'baseRadius')];
  const [a, b] = v.turnBackIntervals[0]!;
  return [cam.input.follower === 'flat-face'
    ? note('turns-back', `A flat face cannot follow this cam. Between ${degrees(a)}° and ${degrees(b)}° the curve it needs turns back on itself, because the base circle is too small for this motion. The base circle must be larger than ${mm2(cam.input.baseRadius - v.leastTravelRate)} mm.`, 'baseRadius')
    : note('turns-back', `A roller of ${mm2(cam.input.rollerRadius ?? 0)} mm cannot follow this cam. Between ${degrees(a)}° and ${degrees(b)}° the cam it needs turns back on itself, because the pitch curve bends round more tightly there than the roller.`, 'rollerRadius', 'baseRadius')];
}

/** A cam that turns back on itself is still a valid calculation: the verdict is data (SSOT 2.8). */
export function solve(input: CamInput): Outcome<CamData> {
  const made = prepare(input);
  if (!made.ok) return { status: made.status, diagnostics: made.diagnostics };
  const { cam } = made, flat = cam.input.follower === 'flat-face';
  const corner = cam.motion.joins.some((j) => j.class === 'velocity-step');
  const verdict = profileVerdict(cam), d = cam.startHeight, e = cam.input.offset;
  return {
    status: 'valid',
    diagnostics: verdictNote(cam, verdict),
    data: {
      primeRadius: cam.primeRadius, startHeight: d, stations: stationsOf(cam),
      ...(flat
        ? { flatFace: flatFaceOf(cam) }
        : {
            pressurePeaks: pressurePeaks(cam),
            dwellPressureAngles: { low: pressureAngle(d, e, 0, 0) + 0, high: pressureAngle(d, e, cam.input.program.lift, 0) + 0 },
          }),
      profileVerdict: verdict,
      ...(flat ? {} : corner ? { leastPitchCurveRadiusOmitted: 'velocity-step-corner' as const } : { leastPitchCurveRadius: leastPitchCurveRadius(cam) }),
    },
  };
}

export interface CamPosition {
  readonly s: Numeric; readonly slope: Numeric; readonly slope2: Numeric;
  readonly tracePoint: Vec; readonly pitchPoint: Vec; readonly pitchRadius: Numeric;
  readonly pressureAngle: Numeric;
  readonly profilePoint: Vec; readonly profileRadius: Numeric;
  readonly travelRate: Numeric;
  readonly insideTurnBack: boolean;
  /** Knife edge and roller: `unsupported` where the pitch curve is not convex, `singular` at a corner. */
  readonly pitchCurveRadius?: Numeric;
  /** Flat face only. */
  readonly contactOffset?: Numeric; readonly flatRadius?: Numeric;
  /** Present at a join: the values on each side of those that can jump. */
  readonly atJoin?: { readonly before: CamPoint; readonly after: CamPoint };
}

const value = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });

export function query(input: CamInput, theta: number): Outcome<CamPosition> {
  const made = prepare(input);
  if (!made.ok) return { status: made.status, diagnostics: made.diagnostics };
  if (!(theta >= 0 && theta <= TWO_PI)) return { status: 'unsupported', diagnostics: [note('angle-out-of-range', 'The cam angle must be from 0° to 360°.', 'theta')] };
  // 0 and a full turn are one position: give them one answer.
  const { cam } = made, flat = cam.input.follower === 'flat-face', at = theta === TWO_PI ? 0 : theta, p = cam.at(at), tol = tolerance(cam);
  const join = cam.motion.joins.find((j) => Math.min(Math.abs(j.angle - theta), Math.abs(j.angle + TWO_PI - theta)) <= JOIN_TOLERANCE_RAD);
  const before = join ? cam.at(at, 'before') : undefined;
  const radius: Numeric = join?.class === 'velocity-step' ? { valueSI: null, unitSI: 'm', status: 'singular', reason: 'velocity-step-corner' }
    : p.pitchCurveRadius === null ? { valueSI: null, unitSI: 'm', status: 'unsupported', reason: 'not-convex' }
    : value(p.pitchCurveRadius, 'm');
  return {
    status: 'valid', diagnostics: [],
    data: {
      s: value(p.s, 'm'), slope: value(p.slope, 'm'), slope2: value(p.slope2, 'm'),
      tracePoint: p.tracePoint, pitchPoint: p.pitchPoint, pitchRadius: value(p.pitchRadius, 'm'),
      pressureAngle: value(p.pressureAngle, 'rad'),
      profilePoint: p.profilePoint, profileRadius: value(p.profileRadius, 'm'),
      travelRate: value(p.travelRate, 'm'),
      insideTurnBack: p.travelRate < -tol || (before !== undefined && before.travelRate < -tol),
      ...(flat ? { contactOffset: value(p.contactOffset!, 'm'), flatRadius: value(p.flatRadius!, 'm') } : { pitchCurveRadius: radius }),
      ...(before ? { atJoin: { before, after: p } } : {}),
    },
  };
}
