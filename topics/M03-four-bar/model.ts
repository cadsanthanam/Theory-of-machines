// M03 planar four-bar: exact geometry model, pure, no rendering, no clock. Ideal rigid links; positions only.
// Source: topic SSOT section 2 (modelId M03-planar-four-bar-exact 1.0.0-draft, convention planar-ccw-x-right-y-up).
// Status DRAFT: not faculty-approved, rights open. Lengths are on an integer-mm lattice (10 to 300 mm).
// Links L1..L4 keep their identity in cyclic order; f is the grounded link, i the adjacent input link.
// Roles: ground g = L_f, input a = L_i, coupler b = L_(f+2), output c = L_(f-e), e = +1 when i follows f.
// O = (0,0) and D = (g,0) are the fixed pivots, A the input/coupler joint, B the output/coupler joint.

export type Classification = 'crank-rocker' | 'double-crank' | 'double-rocker' | 'non-Grashof' | 'change-point' | 'infeasible' | 'degenerate';
export type RunStatus = 'valid' | 'event-limited' | 'infeasible' | 'invalid-input';
export type QueryStatus = 'valid' | 'event-limited' | 'infeasible' | 'underdetermined' | 'singular' | 'invalid-input';
export type EventKind = 'inner-tangent' | 'outer-tangent' | 'coincident';
export interface FourBarInput { readonly lengthsMm: readonly [number, number, number, number]; readonly groundIndex: number; readonly inputIndex: number; readonly branch: 1 | -1; readonly couplerU: number; readonly couplerV: number }
export interface Roles { readonly g: number; readonly a: number; readonly b: number; readonly c: number }
export interface DomainEvent { readonly theta: number; readonly kind: EventKind }
export interface Domain { readonly alpha: number; readonly beta: number; readonly intervals: readonly (readonly [number, number])[]; readonly events: readonly DomainEvent[]; readonly fullAngularCoverage: boolean; readonly uninterruptedRotation: boolean }
export interface Run {
  readonly status: RunStatus; readonly classification: Classification;
  readonly closureMarginMm?: number; readonly grashofMarginMm?: number;
  readonly rolesMm?: Roles; readonly domain?: Domain; readonly reason?: string;
}
export type Pt = readonly [number, number];
export interface Query { readonly status: QueryStatus; readonly A?: Pt; readonly B?: Pt; readonly P?: Pt; readonly mu?: number; readonly acuteMu?: number }

const TAU = 2 * Math.PI;
const wrap = (k: number) => 1 + ((((k - 1) % 4) + 4) % 4);
const SINGULAR_GUARD = 1e-10; // rad, SSOT 2.6 conservative numerical guard

export function validateInput(x: FourBarInput): string | null {
  if (x.lengthsMm.length !== 4 || x.lengthsMm.some((l) => !Number.isInteger(l) || l < 10 || l > 300)) return 'lengths must be four whole millimetres from 10 to 300';
  if (![1, 2, 3, 4].includes(x.groundIndex) || ![1, 2, 3, 4].includes(x.inputIndex)) return 'link numbers must be 1 to 4';
  if (x.inputIndex !== wrap(x.groundIndex + 1) && x.inputIndex !== wrap(x.groundIndex - 1)) return 'the input must be a link next to the fixed link';
  if (x.branch !== 1 && x.branch !== -1) return 'branch must be +1 or -1';
  if (!Number.isFinite(x.couplerU) || !Number.isFinite(x.couplerV)) return 'coupler coordinates must be finite numbers';
  if (!Number.isInteger(Math.round(x.couplerU * 20)) || Math.abs(x.couplerU * 20 - Math.round(x.couplerU * 20)) > 1e-9 || x.couplerU < -1 || x.couplerU > 2) return 'coupler u must be from -1 to 2 in steps of 0.05';
  if (Math.abs(x.couplerV * 20 - Math.round(x.couplerV * 20)) > 1e-9 || x.couplerV < -1 || x.couplerV > 1) return 'coupler v must be from -1 to 1 in steps of 0.05';
  return null;
}

export function roles(x: FourBarInput): Roles {
  const L = (k: number) => x.lengthsMm[wrap(k) - 1]!, e = x.inputIndex === wrap(x.groundIndex + 1) ? 1 : -1;
  return { g: L(x.groundIndex), a: L(x.inputIndex), b: L(x.groundIndex + 2), c: L(x.groundIndex - e) };
}

/** F(t) = 2 asin(sqrt((t^2 - min^2) / (4 g a))), the input angle at which the diagonal AD has length t. Exact 0 and pi at the ends. */
function angleAtDistance(t: number, g: number, a: number): number {
  const min = Math.abs(g - a), max = g + a;
  if (t === min) return 0;
  if (t === max) return Math.PI;
  return 2 * Math.asin(Math.sqrt((t * t - min * min) / (4 * g * a)));
}

function classify(x: FourBarInput): { classification: Classification; C: number; G: number } {
  const [s, p, q, l] = [...x.lengthsMm].sort((m, n) => m - n) as [number, number, number, number];
  const C = s + p + q - l, G = p + q - s - l;
  if (C < 0) return { classification: 'infeasible', C, G };
  if (C === 0) return { classification: 'degenerate', C, G };
  if (G < 0) return { classification: 'non-Grashof', C, G };
  if (G === 0) return { classification: 'change-point', C, G };
  // Strict Grashof: the shortest link is unique. Ground = shortest gives a double-crank, adjacent a crank-rocker, opposite a double-rocker.
  const shortest = x.lengthsMm.indexOf(s) + 1, f = x.groundIndex;
  const classification: Classification = shortest === f ? 'double-crank' : wrap(f + 1) === shortest || wrap(f - 1) === shortest ? 'crank-rocker' : 'double-rocker';
  return { classification, C, G };
}

/** Exact feasible angular domain of the input (SSOT 2.4) and its events (SSOT 2.6). */
export function domainOf(r: Roles): Domain {
  const { g, a, b, c } = r, lo = Math.abs(b - c), hi = b + c, min = Math.abs(g - a), max = g + a;
  const alpha = lo <= min ? 0 : angleAtDistance(lo, g, a), beta = hi >= max ? Math.PI : angleAtDistance(hi, g, a);
  let intervals: [number, number][];
  if (alpha === 0 && beta === Math.PI) intervals = [[0, TAU]];
  else if (alpha > 0 && beta === Math.PI) intervals = [[alpha, TAU - alpha]];
  else intervals = [[alpha, beta], [TAU - beta, TAU - alpha]];
  const events: DomainEvent[] = [];
  const add = (theta: number, kind: EventKind) => { if (!events.some((e) => e.theta === theta)) events.push({ theta, kind }); };
  for (const [t, outer] of [[lo, false], [hi, true]] as const) {
    if (t < min || t > max) continue;
    const th = angleAtDistance(t, g, a), kind: EventKind = outer ? 'outer-tangent' : min === 0 && lo === 0 ? 'coincident' : 'inner-tangent';
    add(th, kind);
    if (th !== 0 && th !== Math.PI) add(TAU - th, kind);
  }
  events.sort((m, n) => m.theta - n.theta);
  const full = alpha === 0 && beta === Math.PI;
  return { alpha, beta, intervals, events, fullAngularCoverage: full, uninterruptedRotation: full && events.length === 0 };
}

export function runOf(x: FourBarInput): Run {
  const bad = validateInput(x);
  if (bad) return { status: 'invalid-input', classification: 'infeasible', reason: bad };
  const { classification, C, G } = classify(x);
  if (classification === 'infeasible') return { status: 'infeasible', classification, closureMarginMm: C, grashofMarginMm: G, reason: 'These four lengths cannot form a closed chain.' };
  if (classification === 'degenerate') return { status: 'infeasible', classification, closureMarginMm: C, grashofMarginMm: G, reason: 'The links can only lie on one straight line; normal motion is not defined.' };
  const rolesMm = roles(x), domain = domainOf(rolesMm);
  return { status: domain.events.length > 0 ? 'event-limited' : 'valid', classification, closureMarginMm: C, grashofMarginMm: G, rolesMm, domain };
}

const near = (m: number, n: number) => Math.abs(m - n) <= 8 * Number.EPSILON * Math.max(1, Math.abs(m), Math.abs(n)); // exact stored event, within rounding of the same formula
const circ = (m: number, n: number) => { const d = Math.abs(m - n) % TAU; return Math.min(d, TAU - d); };

/** Pose at input angle theta (radians). Lengths in the result are millimetres, drawing frame O = (0,0), D = (g,0). */
export function queryAt(x: FourBarInput, theta: number): Query {
  if (typeof theta !== 'number' || !Number.isFinite(theta) || theta < 0 || theta > TAU) return { status: 'invalid-input' };
  const run = runOf(x);
  if (run.status === 'invalid-input' || !run.domain || !run.rolesMm) return { status: run.status === 'invalid-input' ? 'invalid-input' : 'infeasible' };
  const { g, a, b, c } = run.rolesMm, { domain } = run;
  if ((theta === 0 || theta === TAU) && g === a && b !== c) return { status: 'infeasible' };
  // An interval end is an exact stored event: an angle that is one rounding step off it (for example after a round trip through degrees) still belongs to the interval.
  if (!domain.intervals.some(([s, e]) => (theta >= s || near(s, theta)) && (theta <= e || near(e, theta)))) return { status: 'infeasible' };
  const event = domain.events.find((ev) => near(ev.theta, theta) || (ev.theta === 0 && near(TAU, theta)));
  const A: Pt = [a * Math.cos(theta), a * Math.sin(theta)];
  if (event?.kind === 'coincident') return { status: 'underdetermined' };
  let status: QueryStatus = 'valid', B: Pt;
  const dx = g - A[0], dy = -A[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, jx = -uy, jy = ux;
  if (event) {
    // Aligned links: h = 0 and B lies on the line AD (SSOT 2.6).
    status = 'event-limited';
    const along = event.kind === 'outer-tangent' || b >= c ? b : -b;
    B = [A[0] + along * ux, A[1] + along * uy];
  } else {
    if (domain.events.some((ev) => circ(ev.theta, theta) <= SINGULAR_GUARD) || d <= 1e-9) return { status: 'singular' };
    // Stable factors of h^2 = (b+c-d)(b+c+d)(d-|b-c|)(d+|b-c|)/(4 d^2); distances in mm here, fine on the lattice.
    const lo = Math.abs(b - c), hi = b + c, r = Math.min(theta, TAU - theta), { alpha, beta } = domain;
    const min = Math.abs(g - a), max = g + a, s2 = (v: number) => Math.sin(v / 2) ** 2;
    const L = lo <= min ? min * min - lo * lo + 4 * g * a * s2(r) : 4 * g * a * Math.sin((r + alpha) / 2) * Math.sin((r - alpha) / 2);
    const H = hi >= max ? hi * hi - max * max + 4 * g * a * s2(Math.PI - r) : 4 * g * a * Math.sin((beta + r) / 2) * Math.sin((beta - r) / 2);
    if (!(L > 0 && H > 0)) return { status: 'singular' };
    const h = Math.sqrt(L * H) / (2 * d), xp = ((b - c) * (b + c) + d * d) / (2 * d);
    B = [A[0] + xp * ux + x.branch * h * jx, A[1] + xp * uy + x.branch * h * jy];
  }
  const ab: Pt = [B[0] - A[0], B[1] - A[1]];
  const P: Pt = [A[0] + x.couplerU * ab[0] - x.couplerV * ab[1], A[1] + x.couplerU * ab[1] + x.couplerV * ab[0]];
  const ba: Pt = [A[0] - B[0], A[1] - B[1]], bd: Pt = [g - B[0], -B[1]];
  const mu = Math.atan2(Math.abs(ba[0] * bd[1] - ba[1] * bd[0]), ba[0] * bd[0] + ba[1] * bd[1]);
  return { status, A, B, P, mu, acuteMu: Math.min(mu, Math.PI - mu) };
}

/** Chain label for the chosen lengths: which cyclic neighbour of the fixed link turns fully if any. */
export const turnsFully = (run: Run): boolean => !!run.domain?.fullAngularCoverage;

/** Nearest reachable input angle (radians) to a requested one, or null when no pose exists. Stops the handle at a real motion limit. */
export function nearestReachable(run: Run, theta: number): number | null {
  let best: number | null = null, gap = Infinity;
  for (const [s, e] of run.domain?.intervals ?? []) {
    const c = Math.min(Math.max(theta, s), e), d = Math.abs(c - theta);
    if (d < gap) { gap = d; best = c; }
  }
  return best;
}
