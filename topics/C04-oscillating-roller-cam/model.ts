// C04 science: a plate cam turning a swinging arm with a roller. Layout, pitch curve by inversion, roller cam, pressure angle, the pitch
// curve's radius and where the cam turns back on itself. SI in, SI out, anticlockwise positive. Equations (1) to (7) and states: topic SSOT
// section 2. The motion laws belong to C02: the swing is its lift-free shape times the swing amplitude (edge E1). No React, no drawing.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { prepare as prepareMotion, solve as solveMotion } from '../C02-follower-motion-laws/model';
import type { MotionInput, Program, Side } from '../C02-follower-motion-laws/model';

export const MODEL_ID = 'c04-swinging-roller-cam';
export const MODEL_VERSION = '0.1.0-draft';
export const CONVENTION_ID = 'C-xy-ccw-v1';
/** Inclusive limits of the model domain (SSOT 2.6). The learner's fields are narrower. */
export const LIMITS = {
  swing: { min: (0.5 * Math.PI) / 180, max: (60 * Math.PI) / 180 },
  pivotDistance: { min: 0.01, max: 0.5 },
  armLength: { min: 0.005, max: 0.5 },
  baseRadius: { min: 0.005, max: 0.2 },
  rollerRadius: { min: 0.001, max: 0.1 },
} as const;
export const DIRECTIONS = ['counter-clockwise', 'clockwise'] as const;
export type Direction = (typeof DIRECTIONS)[number];
/** The lift handed to C02, which has no effect on the shapes read from it (SSOT 2.4). */
export const NOMINAL_LIFT_M = 0.05;

/** C02's program with the lift replaced by the swing amplitude. */
export interface SwingProgram extends Omit<MotionInput, 'lift'> {
  readonly swing: number;
}
export interface SwingCamInput {
  readonly program: SwingProgram;
  readonly pivotDistance: number;
  readonly armLength: number;
  readonly baseRadius: number;
  readonly rollerRadius: number;
  readonly direction: Direction;
}

export type Vec = readonly [number, number];
const TWO_PI = 2 * Math.PI;
const JOIN_TOLERANCE_RAD = 1e-12;

// Equations. Each takes checked numbers. delta is +1 for a cam turning anticlockwise, -1 for clockwise.
/** A ground point, seen in the cam's own axes: turned through -delta*theta. */
export const toCam = ([x, y]: Vec, theta: number, delta = 1): Vec => {
  const t = delta * theta;
  return [x * Math.cos(t) + y * Math.sin(t), -x * Math.sin(t) + y * Math.cos(t)];
};
/** The point a length L from a pivot, in the direction psi from the +x axis. */
export const armPoint = (pivot: Vec, L: number, psi: number): Vec => [pivot[0] + L * Math.cos(psi), pivot[1] + L * Math.sin(psi)];
/** The arm's direction with the roller's centre on the prime circle (needs |c - L| < Rp < c + L). */
export const startDirection = (c: number, L: number, Rp: number): number => Math.acos((c * c + L * L - Rp * Rp) / (2 * c * L));
/** How far the roller's centre is from the cam centre with the arm at psi. */
export const centreDistance = (c: number, L: number, psi: number): number => Math.sqrt(c * c + L * L - 2 * c * L * Math.cos(psi));
/** (2): the pitch curve's tangent, written in ground axes. */
export function pitchTangent(c: number, L: number, psi: number, slope: number, delta: number): Vec {
  const cx = -c + L * Math.cos(psi), cy = L * Math.sin(psi);
  return [-L * slope * Math.sin(psi) + delta * cy, L * slope * Math.cos(psi) - delta * cx];
}
/** The two legs of (3) with the arm at psi and at rest: L - c cos psi, along the arm from the foot of the perpendicular dropped from the cam centre, and c sin psi, that perpendicular. */
export const pressureLegs = (c: number, L: number, psi: number): Vec => [L - c * Math.cos(psi), c * Math.sin(psi)];
/** The angle at the roller's centre between the arm and the line to the cam centre, with the centre r from the cam centre. */
export const angleAtRoller = (c: number, L: number, r: number): number => Math.acos((L * L + r * r - c * c) / (2 * L * r));
/** The swing that carries the roller's centre a given length along its arc. */
export const swingFromArc = (arc: number, L: number): number => arc / L;
/** (3), from the way the roller's centre can move: positive leans away from the pivot. */
export const pressureAngle = (c: number, L: number, psi: number, slope: number, delta: number): number => {
  const [along, across] = pressureLegs(c, L, psi);
  return Math.atan2(along - delta * L * slope, across);
};

/** The roller's radius straight in from its centre, against the unit normal that points away from the cam. */
export const rollerInside = ([x, y]: Vec, [nx, ny]: Vec, Rr: number): Vec => [x - Rr * nx, y - Rr * ny];
// The learner's own construction: the same offset applied to a pitch curve known only at the points placed on the pivot stations.
// Lengths are in whatever one unit the points are given in.
/** A smooth closed curve through points taken in order round the centre, for the learner's own pitch curve. */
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
/** The cam for the roller centres placed: the curve through them, taken the roller's radius straight in. `marks` are in station order. */
export function camFromPoints(marks: readonly Vec[], rollerRadius: number): readonly Vec[] {
  if (marks.length < 3) return [];
  const ring = throughPoints(marks, 16).slice(0, -1), m = ring.length;
  const out = ring.map((p, i) => {
    const a = ring[(i + m - 1) % m]!, b = ring[(i + 1) % m]!, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    // The normal of the curve here, turned to point away from the cam centre.
    const away = -dy * p[0] + dx * p[1] > 0 ? 1 : -1;
    return rollerInside(p, [(away * -dy) / len, (away * dx) / len], rollerRadius);
  });
  out.push(out[0]!);
  return out;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const UNOPENABLE = 'This case cannot be opened. The preset is shown instead.';
const KEYS = ['program', 'pivotDistance', 'armLength', 'baseRadius', 'rollerRadius', 'direction'] as const;
const PROGRAM_KEYS = ['swing', 'riseAngle', 'topDwell', 'returnAngle', 'bottomDwell', 'riseLaw', 'returnLaw', 'camSpeed'] as const;
const within = (x: number, { min, max }: { min: number; max: number }) => x >= min - 1e-12 && x <= max + 1e-12;
const mm = (m: number) => (1000 * m).toFixed(2);
const degrees = (theta: number) => ((theta * 180) / Math.PI).toFixed(1);
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

type Refusal = { ok: false; status: 'invalid-input' | 'unsupported'; diagnostics: Diagnostic[] };
type Checked = { ok: true; value: SwingCamInput; motion: Program };

function check(raw: unknown): Checked | Refusal {
  const bad = (...diagnostics: Diagnostic[]): Refusal => ({ ok: false, status: 'invalid-input', diagnostics });
  if (!isRecord(raw)) return bad(note('missing-key', UNOPENABLE, ...KEYS));
  const unknown = Object.keys(raw).filter((k) => !(KEYS as readonly string[]).includes(k));
  if (unknown.length) return bad(note('unknown-key', UNOPENABLE, ...unknown));
  const missing = KEYS.filter((k) => raw[k] === undefined);
  if (missing.length) return bad(note('missing-key', UNOPENABLE, ...missing));
  const program = raw.program;
  if (!isRecord(program)) return bad(note('missing-key', UNOPENABLE, 'program'));
  const extra = Object.keys(program).filter((k) => !(PROGRAM_KEYS as readonly string[]).includes(k));
  if (extra.length) return bad(note('unknown-key', UNOPENABLE, ...extra.map((k) => `program.${k}`)));
  if (program.swing === undefined) return bad(note('missing-key', UNOPENABLE, 'program.swing'));
  if (!(DIRECTIONS as readonly unknown[]).includes(raw.direction)) return bad(note('unknown-direction', UNOPENABLE, 'direction'));

  const finite = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
  const nan = [
    ...(['pivotDistance', 'armLength', 'baseRadius', 'rollerRadius'] as const).filter((k) => !finite(raw[k])),
    ...(finite(program.swing) ? [] : ['program.swing']),
  ];
  if (nan.length) return bad(note('not-a-number', 'Enter a number.', ...nan));

  const p = raw as unknown as SwingCamInput, faults: Diagnostic[] = [];
  if (!within(p.program.swing, LIMITS.swing)) faults.push(note('swing-range', 'The swing must be from 0.5° to 60°.', 'program.swing'));
  if (!within(p.pivotDistance, LIMITS.pivotDistance)) faults.push(note('pivot-range', 'The pivot distance must be from 10 to 500 mm.', 'pivotDistance'));
  if (!within(p.armLength, LIMITS.armLength)) faults.push(note('arm-range', 'The arm length must be from 5 to 500 mm.', 'armLength'));
  if (!within(p.baseRadius, LIMITS.baseRadius)) faults.push(note('base-range', 'The base circle radius must be from 5 to 200 mm.', 'baseRadius'));
  if (!within(p.rollerRadius, LIMITS.rollerRadius)) faults.push(note('roller-range', 'The roller radius must be from 1 to 100 mm.', 'rollerRadius'));
  const { swing, ...rest } = p.program;
  const motion = prepareMotion({ lift: NOMINAL_LIFT_M, ...rest });
  if (!motion.ok) faults.push(...motion.diagnostics.map((d) => ({ ...d, fields: d.fields.map((f) => `program.${f}`) })));
  if (faults.length || !motion.ok) return bad(...faults);

  const { pivotDistance: c, armLength: L, rollerRadius: Rr } = p, Rp = p.baseRadius + Rr;
  if (!(Rp > Math.abs(c - L) + 1e-12 && Rp < c + L - 1e-12))
    return bad(note('arm-cannot-reach', `With these lengths the arm cannot put the roller on the prime circle. The prime radius must be between ${mm(Math.abs(c - L))} and ${mm(c + L)} mm.`, 'armLength', 'pivotDistance', 'baseRadius', 'rollerRadius'));
  const psi0 = startDirection(c, L, Rp);
  if (psi0 + swing >= Math.PI - 1e-12)
    return bad(note('arm-past-line-of-centres', `This swing would carry the arm past the line through the pivot and the cam centre. Use a swing of less than ${degrees(Math.PI - psi0)}°.`, 'program.swing'));
  const furthest = centreDistance(c, L, psi0 + swing) - Rr;
  if (c <= furthest + 1e-12)
    return bad(note('pivot-inside-cam', `At full swing the cam would reach past the pivot (${mm(furthest)} mm against ${mm(c)} mm). Move the pivot further out or use a smaller swing.`, 'pivotDistance', 'program.swing'));
  const { riseLaw, returnLaw } = motion.program.input;
  if (riseLaw === 'uniform-velocity' || returnLaw === 'uniform-velocity')
    return {
      ok: false, status: 'unsupported',
      diagnostics: [note('velocity-step-with-roller', "Uniform velocity makes the arm's speed change suddenly at the ends of the stroke, so the pitch curve has corners that a roller cannot follow. Choose another law.", 'program')],
    };
  const value: SwingCamInput = { program: { swing, ...rest }, pivotDistance: c, armLength: L, baseRadius: p.baseRadius, rollerRadius: Rr, direction: p.direction };
  return { ok: true, value, motion: motion.program };
}

export function validate(raw: unknown): { ok: true; value: SwingCamInput } | Refusal {
  const c = check(raw);
  return c.ok ? { ok: true, value: c.value } : c;
}

/** Everything the follower and the cam have at one cam angle, on one side of a join. */
export interface CamPoint {
  readonly angle: number;
  /** Swing from the lowest position and its derivatives by cam angle. */
  readonly swing: number; readonly swingSlope: number; readonly swingSlope2: number; readonly swingSlope3: number;
  readonly armDirection: number;
  /** In the ground axes. */
  readonly rollerCentre: Vec; readonly radius: number; readonly arcTravel: number;
  /** In the cam's axes. */
  readonly pivotStation: Vec; readonly pitchPoint: Vec;
  readonly pressureAngle: number;
  /** Radius of curvature of the pitch curve, or null where it is not convex. */
  readonly pitchCurveRadius: number | null;
  readonly profilePoint: Vec; readonly profileRadius: number;
  /** sigma: how fast the touching point moves along the cam, m per radian. */
  readonly travelRate: number;
}

export interface SwingCam {
  readonly input: SwingCamInput;
  readonly motion: Program;
  readonly primeRadius: number;
  /** The arm's direction at the lowest position. */
  readonly startDirection: number;
  /** +1 anticlockwise, -1 clockwise. */
  readonly delta: number;
  readonly joins: readonly number[];
  at(theta: number, side?: Side): CamPoint;
}

/** (6) and (7) and their derivatives by cam angle, at one point. */
function shapeAt(cam: { input: SwingCamInput; delta: number }, p: { armDirection: number; swingSlope: number; swingSlope2: number; swingSlope3: number }) {
  const { pivotDistance: c, armLength: L } = cam.input, d = cam.delta, psi = p.armDirection, l1 = p.swingSlope, l2 = p.swingSlope2, l3 = p.swingSlope3;
  const a: Vec = [Math.cos(psi), Math.sin(psi)], Ja: Vec = [-a[1], a[0]];
  const mix = (k: number, m: number): Vec => [k * Ja[0] + m * a[0], k * Ja[1] + m * a[1]];
  const V = pitchTangent(c, L, psi, l1, d), V1 = mix(L * l2, L * l1 * (d - l1)), V2 = mix(L * (l3 + l1 * l1 * (d - l1)), L * l2 * (d - 3 * l1));
  const square = V[0] * V[0] + V[1] * V[1], size = Math.sqrt(square), dot = V[0] * V1[0] + V[1] * V1[1];
  const cross = V[0] * V1[1] - V[1] * V1[0], turn = cross / square;
  const turnSlope = (V[0] * V2[1] - V[1] * V2[0]) / square - (2 * cross * dot) / (square * square);
  return { size, sizeSlope: dot / size, convexity: 1 - d * turn, convexitySlope: -d * turnSlope };
}

function camOf(input: SwingCamInput, motion: Program): SwingCam {
  const { pivotDistance: c, armLength: L, rollerRadius: Rr } = input, swing = input.program.swing;
  const delta = input.direction === 'clockwise' ? -1 : 1, primeRadius = input.baseRadius + Rr, psi0 = startDirection(c, L, primeRadius);
  const pivot: Vec = [-c, 0];
  return {
    input, motion, primeRadius, startDirection: psi0, delta,
    joins: motion.joins.map((j) => j.angle),
    at(theta, side = 'after') {
      const m = motion.at(theta, side), k = swing / NOMINAL_LIFT_M;
      const l = k * m.s, l1 = k * m.slope, l2 = k * m.slope2, l3 = k * m.slope3, psi = psi0 + l;
      const centre = armPoint(pivot, L, psi), V = pitchTangent(c, L, psi, l1, delta), size = Math.hypot(...V);
      const shape = shapeAt({ input, delta }, { armDirection: psi, swingSlope: l1, swingSlope2: l2, swingSlope3: l3 });
      // The unit normal away from the cam is delta*J*V/|V|; the roller touches on the other side of its centre.
      const n: Vec = [(-delta * V[1]) / size, (delta * V[0]) / size];
      const ground = rollerInside(centre, n, Rr), profile = toCam(ground, theta, delta);
      return {
        angle: theta, swing: l, swingSlope: l1, swingSlope2: l2, swingSlope3: l3, armDirection: psi,
        rollerCentre: centre, radius: centreDistance(c, L, psi), arcTravel: L * l,
        pivotStation: toCam(pivot, theta, delta), pitchPoint: toCam(centre, theta, delta),
        pressureAngle: pressureAngle(c, L, psi, l1, delta) + 0,
        pitchCurveRadius: shape.convexity > 1e-12 ? size / shape.convexity : null,
        profilePoint: [profile[0] + 0, profile[1] + 0], profileRadius: Math.hypot(...profile),
        travelRate: size - Rr * shape.convexity,
      };
    },
  };
}

export function prepare(raw: unknown): { ok: true; cam: SwingCam } | Refusal {
  const c = check(raw);
  return c.ok ? { ok: true, cam: camOf(c.value, c.motion) } : c;
}

// Searches. Each smooth piece lies between two joins; its ends are read from inside it.
type Sample = (theta: number, side: Side) => number;
const piecesOf = (cam: SwingCam): [number, number][] => cam.joins.map((a, i) => [a, cam.joins[i + 1] ?? TWO_PI]);
const sideAt = (theta: number, b: number): Side => (theta >= b - JOIN_TOLERANCE_RAD ? 'before' : 'after');

function bisect(inside: (theta: number) => boolean, lo: number, hi: number): number {
  const start = inside(lo);
  for (let i = 0; i < 90; i++) {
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
/** The smallest value over the turn: at a piece end, or where the slope passes through zero inside a piece. The first of equal values wins. */
function smallest(cam: SwingCam, value: (p: CamPoint) => number | null, slope: (p: CamPoint) => number, tolerance: number): { value: number; angle: number } {
  let best: { value: number; angle: number } | null = null;
  for (const piece of piecesOf(cam)) {
    const [a, b] = piece;
    for (const angle of [a, ...roots((t, side) => slope(cam.at(t, side)), piece, 2000), b]) {
      const v = value(cam.at(angle, angle === b ? 'before' : 'after'));
      if (v !== null && (best === null || v < best.value - tolerance)) best = { value: v, angle };
    }
  }
  return best!;
}

/** Lengths within this are equal: 1e-9 of the natural length of the case (SSOT 2.9). */
const tolerance = (cam: SwingCam) => 1e-9 * (cam.primeRadius + cam.input.armLength * cam.input.program.swing);

export type Verdict = 'follows' | 'sharp-point' | 'turns-back';
export interface TurnBack { readonly verdict: Verdict; readonly turnBackIntervals: readonly (readonly [number, number])[]; readonly leastTravelRate: number; readonly leastTravelRateAt: number }

export function profileVerdict(cam: SwingCam): TurnBack {
  const tol = tolerance(cam), Rr = cam.input.rollerRadius;
  const travelSlope = (p: CamPoint) => { const g = shapeAt(cam, p); return g.sizeSlope - Rr * g.convexitySlope; };
  const least = smallest(cam, (p) => p.travelRate, travelSlope, tol * 1e-3);
  const intervals: [number, number][] = [];
  for (const piece of piecesOf(cam)) {
    const [a, b] = piece, back = (t: number) => cam.at(t, sideAt(t, b)).travelRate < -tol;
    // 2000 samples, plus the turning points, so that a narrow dip between two samples is not missed.
    const samples = [...Array.from({ length: 2001 }, (_, i) => (i === 2000 ? b : a + ((b - a) * i) / 2000)), ...roots((t, side) => travelSlope(cam.at(t, side)), piece)].sort((x, y) => x - y);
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
  readonly side: 'away-from-pivot' | 'toward-pivot' | 'none';
}
function peaksOf(cam: SwingCam): PressurePeak[] {
  const { pivotDistance: c, armLength: L } = cam.input, d = cam.delta;
  // The sign of dphi/dtheta, from phi = atan2(N, D).
  const rate = (p: CamPoint) => {
    const s = Math.sin(p.armDirection), k = Math.cos(p.armDirection), N = L - c * k - d * L * p.swingSlope, D = c * s;
    return (c * s * p.swingSlope - d * L * p.swingSlope2) * D - N * c * k * p.swingSlope;
  };
  return cam.motion.segments.filter((s) => s.law).map((segment) => {
    let best: { angle: number; value: number } | null = null;
    for (const piece of piecesOf(cam)) {
      const [a, b] = piece;
      if (a < segment.start - JOIN_TOLERANCE_RAD || b > segment.end + JOIN_TOLERANCE_RAD) continue;
      for (const angle of [a, ...roots((t, side) => rate(cam.at(t, side)), piece), b]) {
        const value = cam.at(angle, angle === b ? 'before' : 'after').pressureAngle;
        if (best === null || Math.abs(value) > Math.abs(best.value) + 1e-12) best = { angle, value };
      }
    }
    const { angle, value } = best!;
    return { stroke: segment.kind as 'rise' | 'return', size: Math.abs(value), camAngle: angle, signed: value, side: value > 0 ? 'away-from-pivot' : value < 0 ? 'toward-pivot' : 'none' };
  });
}

export interface LeastRadius { readonly radius: number; readonly camAngle: number; readonly camRadiusThere: number }
function leastPitchCurveRadius(cam: SwingCam): LeastRadius {
  const slope = (p: CamPoint) => { const g = shapeAt(cam, p); return g.sizeSlope * g.convexity - g.size * g.convexitySlope; };
  const least = smallest(cam, (p) => p.pitchCurveRadius, slope, tolerance(cam) * 1e-3);
  return { radius: least.value, camAngle: least.angle, camRadiusThere: least.value - cam.input.rollerRadius };
}

export interface SwingRates {
  readonly stroke: 'rise' | 'return';
  readonly duration: number;
  /** Largest sizes on the stroke, at the declared cam speed. */
  readonly angularVelocity: number; readonly angularAcceleration: number;
  readonly centreSpeed: number; readonly centreAcceleration: number;
}
function ratesOf(cam: SwingCam): SwingRates[] {
  const { swing, ...rest } = cam.input.program, L = cam.input.armLength, k = swing / NOMINAL_LIFT_M;
  const motion = solveMotion({ lift: NOMINAL_LIFT_M, ...rest });
  if (motion.status !== 'valid' && motion.status !== 'event-limited') throw new Error('C02 refused a program it had accepted');
  return motion.data.strokePeaks.map((p) => {
    const w = k * p.velocity, a = k * p.acceleration;
    return { stroke: p.stroke as 'rise' | 'return', duration: p.duration, angularVelocity: w, angularAcceleration: a, centreSpeed: L * w, centreAcceleration: L * a };
  });
}

export interface Station {
  readonly angle: number;
  /** At a join there is one row for each side. */
  readonly side?: Side;
  readonly swing: number; readonly armDirection: number; readonly rollerCentre: Vec; readonly radius: number; readonly pitchPoint: Vec;
  readonly pressureAngle: number; readonly pitchCurveRadius: number | null; readonly profilePoint: Vec; readonly profileRadius: number;
}
function stationsOf(cam: SwingCam): Station[] {
  const angles = [...Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6), ...cam.joins].sort((a, b) => a - b)
    .filter((a, i, all) => i === 0 || a - all[i - 1]! > 1e-9);
  return angles.flatMap((angle) => {
    const join = cam.joins.find((j) => Math.abs(j - angle) <= 1e-9);
    const row = (side?: Side): Station => {
      const p = cam.at(join ?? angle, side);
      return {
        angle: join ?? angle, ...(side ? { side } : {}), swing: p.swing, armDirection: p.armDirection, rollerCentre: p.rollerCentre,
        radius: p.radius, pitchPoint: p.pitchPoint, pressureAngle: p.pressureAngle, pitchCurveRadius: p.pitchCurveRadius,
        profilePoint: p.profilePoint, profileRadius: p.profileRadius,
      };
    };
    return join === undefined ? [row()] : [row('before'), row('after')];
  });
}

export interface SwingCamData {
  readonly primeRadius: number;
  readonly startDirection: number;
  readonly fullSwing: { readonly radius: number; readonly radiusGain: number; readonly arcTravel: number };
  readonly stations: readonly Station[];
  readonly pressurePeaks: readonly PressurePeak[];
  readonly dwellPressureAngles: { readonly low: number; readonly high: number };
  readonly leastPitchCurveRadius: LeastRadius;
  readonly rates: readonly SwingRates[];
  readonly profileVerdict: TurnBack;
}

function verdictNote(cam: SwingCam, v: TurnBack): Diagnostic[] {
  if (v.verdict === 'follows') return [];
  if (v.verdict === 'sharp-point')
    return [note('sharp-point', `The cam comes to a sharp point at ${degrees(v.leastTravelRateAt)}°. The roller can still follow it, but only just.`, 'rollerRadius')];
  const [a, b] = v.turnBackIntervals[0]!, Rr = cam.input.rollerRadius;
  const radius = leastPitchCurveRadius(cam).radius;
  return [note('turns-back', `A roller of ${mm(Rr)} mm cannot follow this cam. Between ${degrees(a)}° and ${degrees(b)}° the pitch curve bends round more tightly than the roller (${mm(radius)} mm against ${mm(Rr)} mm), so the cam it needs turns back on itself.`, 'rollerRadius')];
}

/** A cam that turns back on itself is still a valid calculation: the verdict is data (SSOT 2.8). */
export function solve(input: SwingCamInput): Outcome<SwingCamData> {
  const made = prepare(input);
  if (!made.ok) return { status: made.status, diagnostics: made.diagnostics };
  const { cam } = made, { pivotDistance: c, armLength: L } = cam.input, swing = cam.input.program.swing;
  const psi0 = cam.startDirection, full = centreDistance(c, L, psi0 + swing), verdict = profileVerdict(cam);
  return {
    status: 'valid',
    diagnostics: verdictNote(cam, verdict),
    data: {
      primeRadius: cam.primeRadius, startDirection: psi0,
      fullSwing: { radius: full, radiusGain: full - cam.primeRadius, arcTravel: L * swing },
      stations: stationsOf(cam),
      pressurePeaks: peaksOf(cam),
      dwellPressureAngles: { low: pressureAngle(c, L, psi0, 0, cam.delta) + 0, high: pressureAngle(c, L, psi0 + swing, 0, cam.delta) + 0 },
      leastPitchCurveRadius: leastPitchCurveRadius(cam),
      rates: ratesOf(cam),
      profileVerdict: verdict,
    },
  };
}

export interface SwingPosition {
  readonly swing: Numeric; readonly swingSlope: Numeric; readonly swingSlope2: Numeric;
  readonly armDirection: Numeric;
  readonly rollerCentre: Vec; readonly radius: Numeric; readonly arcTravel: Numeric;
  readonly pivotStation: Vec; readonly pitchPoint: Vec;
  readonly pressureAngle: Numeric;
  /** `unsupported`, reason `not-convex`, where the pitch curve does not bend round the cam centre. */
  readonly pitchCurveRadius: Numeric;
  readonly profilePoint: Vec; readonly profileRadius: Numeric;
  readonly travelRate: Numeric;
  readonly insideTurnBack: boolean;
  readonly angularVelocity: Numeric; readonly angularAcceleration: Numeric;
  /** Present at a join: the values on each side of those that can jump. */
  readonly atJoin?: { readonly before: CamPoint; readonly after: CamPoint };
}

const value = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });

export function query(input: SwingCamInput, theta: number): Outcome<SwingPosition> {
  const made = prepare(input);
  if (!made.ok) return { status: made.status, diagnostics: made.diagnostics };
  if (!(theta >= 0 && theta <= TWO_PI)) return { status: 'unsupported', diagnostics: [note('angle-out-of-range', 'The cam angle must be from 0° to 360°.', 'theta')] };
  // 0 and a full turn are one position: give them one answer.
  const { cam } = made, at = theta === TWO_PI ? 0 : theta, p = cam.at(at), tol = tolerance(cam), w = cam.input.program.camSpeed;
  const join = cam.joins.some((j) => Math.min(Math.abs(j - theta), Math.abs(j + TWO_PI - theta)) <= JOIN_TOLERANCE_RAD);
  const before = join ? cam.at(at, 'before') : undefined;
  return {
    status: 'valid', diagnostics: [],
    data: {
      swing: value(p.swing, 'rad'), swingSlope: value(p.swingSlope, '1'), swingSlope2: value(p.swingSlope2, '1/rad'),
      armDirection: value(p.armDirection, 'rad'),
      rollerCentre: p.rollerCentre, radius: value(p.radius, 'm'), arcTravel: value(p.arcTravel, 'm'),
      pivotStation: p.pivotStation, pitchPoint: p.pitchPoint,
      pressureAngle: value(p.pressureAngle, 'rad'),
      pitchCurveRadius: p.pitchCurveRadius === null ? { valueSI: null, unitSI: 'm', status: 'unsupported', reason: 'not-convex' } : value(p.pitchCurveRadius, 'm'),
      profilePoint: p.profilePoint, profileRadius: value(p.profileRadius, 'm'),
      travelRate: value(p.travelRate, 'm'),
      insideTurnBack: p.travelRate < -tol || (before !== undefined && before.travelRate < -tol),
      angularVelocity: value(w * p.swingSlope, 'rad/s'), angularAcceleration: value(w * w * p.swingSlope2, 'rad/s^2'),
      ...(before ? { atJoin: { before, after: p } } : {}),
    },
  };
}
