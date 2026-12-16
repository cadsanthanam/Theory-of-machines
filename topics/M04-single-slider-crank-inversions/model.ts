// M04 model: the frame-fixed single-slider crank chain (pivot O, crank OA = r, rod AB = l, slider pin B on a guide line y = e).
// Exact ideal geometry, SI units (metres, radians), no time, forces or speeds. Ported from the draft M04 SSOT
// (branch harden/m04, commit 3529750f) section 2.3 and tested against an independent 60-digit reference
// (tests/reference-frame.json). Preview only; the other fixed-link charts (crank, rod, slider) are NOT ported
// because their link-to-machine mapping is still open (chapter SSOT OI-02).
export interface SliderCrankInput { r: number; l: number; e: number; branch: 1 | -1 }
export type Pt = readonly [number, number];
export type PoseStatus = 'valid' | 'tangent' | 'infeasible' | 'invalid-input';
export interface Pose {
  status: PoseStatus;
  /** Position of the crank pin A and slider pin B (B only when status is valid or tangent). */
  A?: Pt; B?: Pt;
  /** Slider coordinate x = B along the guide, from O, in metres. */
  x?: number;
  /** h = e - r sin q (guide height above the crank pin), D = l^2 - h^2, p = signed rod projection on the guide. */
  h?: number; D?: number; p?: number;
  /** Rod direction A to B, radians, from atan2(h, p). */
  theta3?: number;
}
export type RunClass = 'regular' | 'event-limited' | 'infeasible' | 'invalid-input';
export interface Run {
  classification: RunClass;
  /** Extreme slider positions and the crank angles that give them; only for a regular run (l > r + |e|). */
  xMin?: number; xMax?: number; qMin?: number; qMax?: number;
  /** Travel between the extremes, x_max - x_min; 2r when e = 0. */
  stroke?: number;
}

export const TWO_PI = 2 * Math.PI;
/** Band for calling a pose a tangent (the two roots meet). Preview approximation of the SSOT certified test: |D| <= 1e-12 m^2. */
export const TANGENT_TOL = 1e-12;
// Allowed ranges from the SSOT table (metres).
const R_RANGE = [0.02, 0.12] as const, L_RANGE = [0.04, 0.3] as const, E_RANGE = [-0.08, 0.08] as const;

export function validateInput(x: SliderCrankInput): boolean {
  const within = (v: number, [lo, hi]: readonly [number, number]) => Number.isFinite(v) && v >= lo && v <= hi;
  return within(x.r, R_RANGE) && within(x.l, L_RANGE) && within(x.e, E_RANGE) && (x.branch === 1 || x.branch === -1);
}

/** Slider position for crank angle q (radians, 0 to 2 pi inclusive). */
export function queryAt(x: SliderCrankInput, q: number): Pose {
  if (!validateInput(x) || !Number.isFinite(q) || q < 0 || q > TWO_PI) return { status: 'invalid-input' };
  const Ax = x.r * Math.cos(q), Ay = x.r * Math.sin(q), h = x.e - Ay;
  // D = (l - |h|)(l + |h|) keeps its sign and precision near the tangent.
  const D = (x.l - Math.abs(h)) * (x.l + Math.abs(h));
  if (D < -TANGENT_TOL) return { status: 'infeasible', A: [Ax, Ay], h, D };
  const tangent = Math.abs(D) <= TANGENT_TOL;
  const p = tangent ? 0 : x.branch * Math.sqrt(D), px = Ax + p;
  return { status: tangent ? 'tangent' : 'valid', A: [Ax, Ay], B: [px, x.e], x: px, h, D, p, theta3: Math.atan2(h, p) };
}

/** Whole-cycle classification and the two dead centres (SSOT 2.3): collinear crank and rod give |OB| = l + r and l - r. */
export function runOf(x: SliderCrankInput): Run {
  if (!validateInput(x)) return { classification: 'invalid-input' };
  const gMax = x.l - x.r - Math.abs(x.e), gMin = x.r + x.l - Math.abs(x.e);
  if (gMin < 0) return { classification: 'infeasible' };
  if (gMax <= 0) return { classification: 'event-limited' };
  const outer = Math.sqrt((x.l + x.r) ** 2 - x.e ** 2), inner = Math.sqrt((x.l - x.r) ** 2 - x.e ** 2);
  const qOut = Math.asin(x.e / (x.l + x.r)), qIn = Math.PI + Math.asin(x.e / (x.l - x.r)), wrap = (a: number) => ((a % TWO_PI) + TWO_PI) % TWO_PI;
  // Stroke without cancellation: outer^2 - inner^2 = 4 l r exactly, so S = 4 l r / (outer + inner).
  const stroke = (4 * x.l * x.r) / (outer + inner);
  return x.branch === 1
    ? { classification: 'regular', xMax: outer, xMin: inner, qMax: wrap(qOut), qMin: wrap(qIn), stroke }
    : { classification: 'regular', xMax: -inner, xMin: -outer, qMax: wrap(Math.PI - qIn), qMin: wrap(Math.PI - qOut), stroke };
}
