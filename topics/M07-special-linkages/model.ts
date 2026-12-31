// M07 model: the toggle (hold-down) clamp as a planar four-bar, SI units (metres, radians). Positions only: no time, no forces, no friction (chapter SSOT PV14).
// Ground pivots D (clamp arm) and A (handle). Handle crank AB, link BC, clamp arm DC with the jaw point J out along the arm.
// Draft model written for the Plant visit station 7 from standard four-bar kinematics (closure of the loop, velocity ratio from the instantaneous centre of the link),
// tested against an independent 50-digit reference (tests/reference.json). Every dimension is a PROPOSAL (chapter SSOT OI-04, OI-06): not faculty-approved.
export type Pt = readonly [number, number];
export type Status = 'valid' | 'invalid-input' | 'cannot-assemble';
/** The clamp. Frame: x right, y up, the arm pivot D at the origin. In the toggle position the arm points along -x (arm angle pi) and the three pins A, B, C lie on one straight line. */
export interface ToggleDims {
  /** Handle pivot A on the base (m). */
  readonly A: Pt;
  /** Handle crank AB (m). */
  readonly a: number;
  /** Link BC (m). */
  readonly b: number;
  /** Position of the link pin C in the arm's own frame (m): x along the arm from D toward the jaw, y across it (positive is the arm's left as it points to the jaw). */
  readonly c: Pt;
  /** Distance from D to the jaw point J along the arm (m). */
  readonly jaw: number;
}
export const TWO_PI = 2 * Math.PI;
/** Largest handle angle each way from the toggle position the model accepts: 10 degrees past it, 110 degrees open. */
export const H_MIN = (-10 * Math.PI) / 180, H_MAX = (110 * Math.PI) / 180;
const TOL = 1e-9;

/** Where the link pin C sits when the arm is at angle `theta` (radians from +x, anticlockwise). */
export const linkPin = (d: ToggleDims, theta: number): Pt => [d.c[0] * Math.cos(theta) - d.c[1] * Math.sin(theta), d.c[0] * Math.sin(theta) + d.c[1] * Math.cos(theta)];
/** The arm angle in the toggle position: the clamped position, with the arm along -x. */
export const DEAD_ARM = Math.PI;
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** Valid when every length is positive and the three pins really are collinear in the toggle position: |AC| = a + b (the extended toggle). */
export function validToggle(d: ToggleDims): boolean {
  const ok = [d.a, d.b, d.jaw, d.c[0], d.c[1], d.A[0], d.A[1]].every(Number.isFinite) && d.a > 0 && d.b > 0 && d.jaw > 0 && Math.hypot(d.c[0], d.c[1]) > 0;
  return ok && Math.abs(dist(d.A, linkPin(d, DEAD_ARM)) - (d.a + d.b)) < TOL;
}
/** The direction from A to B in the toggle position (straight toward C). */
const deadCrank = (d: ToggleDims) => { const C = linkPin(d, DEAD_ARM); return Math.atan2(C[1] - d.A[1], C[0] - d.A[0]); };

export interface TogglePose {
  status: Status;
  /** Handle pin B, link pin C, jaw point J. */
  B?: Pt; C?: Pt; J?: Pt;
  /** Handle crank angle phi, link angle gamma (B to C) and arm angle theta, radians from +x. */
  phi?: number; gamma?: number; theta?: number;
  /** How far J has travelled from its lowest position (the toggle position), measured along its own circular path (m): arc length, not height: the arc D-radius times the arm's turn from the toggle position. Zero in the toggle position, rises either side. */
  rise?: number;
  /** Angle at B between the crank (B to A) and the link (B to C), radians in [0, pi]: pi when the three pins are in line. */
  toggleAngle?: number;
}
/**
 * One pose. `h` is how far the handle crank has turned from the toggle position (radians), positive in the opening direction, negative past the toggle position (the over-centre side).
 * The loop is closed by intersecting the circle of C about D with the circle of radius b about B; the root kept is the one nearer the toggle-position arm angle, which is the branch the clamp is built in.
 */
export function toggleAt(d: ToggleDims, h: number): TogglePose {
  if (!validToggle(d) || !Number.isFinite(h) || h < H_MIN - 1e-12 || h > H_MAX + 1e-12) return { status: 'invalid-input' };
  const phi = deadCrank(d) + h;
  const B: Pt = [d.A[0] + d.a * Math.cos(phi), d.A[1] + d.a * Math.sin(phi)];
  const rc = Math.hypot(d.c[0], d.c[1]), cAng = Math.atan2(d.c[1], d.c[0]), dd = Math.hypot(B[0], B[1]);
  const cosg = (rc * rc + dd * dd - d.b * d.b) / (2 * rc * dd);
  if (dd < 1e-12 || Math.abs(cosg) > 1) return { status: 'cannot-assemble' };
  const g = Math.acos(cosg), base = Math.atan2(B[1], B[0]);
  const wrap = (x: number) => ((x + 3 * Math.PI) % TWO_PI) - Math.PI;
  const t0 = base + g - cAng, t1 = base - g - cAng;
  const theta = Math.abs(wrap(t0 - DEAD_ARM)) <= Math.abs(wrap(t1 - DEAD_ARM)) ? t0 : t1;
  const C = linkPin(d, theta), gamma = Math.atan2(C[1] - B[1], C[0] - B[0]);
  const J: Pt = [d.jaw * Math.cos(theta), d.jaw * Math.sin(theta)];
  // The interior angle at B between B->A and B->C.
  const toA = Math.atan2(d.A[1] - B[1], d.A[0] - B[0]), between = Math.abs(wrap(gamma - toA));
  return { status: 'valid', B, C, J, phi, gamma, theta, rise: d.jaw * Math.abs(wrap(theta - DEAD_ARM)), toggleAngle: between };
}
/**
 * How fast the arm turns for a given handle turn, d(theta)/d(phi), from the link's instantaneous centre: the crank pin moves a * dphi perpendicular to AB, the link pin moves rc * dtheta perpendicular to DC,
 * and both have the same component along the rigid link BC, so  a sin(gamma - phi) dphi = rc sin(gamma - (theta + cAng)) dtheta. It is zero in the toggle position, where sin(gamma - phi) = 0.
 */
export function armPerHandle(d: ToggleDims, pose: TogglePose): number | null {
  if (pose.status !== 'valid') return null;
  const rc = Math.hypot(d.c[0], d.c[1]), cAng = Math.atan2(d.c[1], d.c[0]);
  const den = rc * Math.sin(pose.gamma! - (pose.theta! + cAng));
  return Math.abs(den) < 1e-12 ? null : (d.a * Math.sin(pose.gamma! - pose.phi!)) / den;
}
