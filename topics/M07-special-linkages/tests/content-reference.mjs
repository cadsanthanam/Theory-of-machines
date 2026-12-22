// Test-only reference for the M07 written sections (Solved problems, Assessment, the reading numbers and the two reading models).
// Dependency-free: Node built-ins only, and no import of the production model (model.ts), of special.ts or of content.ts.
//   node topics/M07-special-linkages/tests/content-reference.mjs           prints the reference as JSON
//   node topics/M07-special-linkages/tests/content-reference.mjs --check   compares it with content-reference.json
//   node topics/M07-special-linkages/tests/content-reference.mjs --write   rewrites content-reference.json
// Routes, each different from the closed forms in the production code:
//   toggle clamp  model.ts closes the loop A-B-C-D by intersecting two circles in closed form. Here pin C is found by a numerical
//                 search (bisection): C is swung round D, away from the line DB, until its measured distance from pin B equals
//                 the link length. The distance grows steadily with that angle, so the search has one answer.
//   rates         model.ts takes the rate from an analytic formula. Here it is the measured change of the arm angle for a small
//                 change of the handle angle (central differences, with one Richardson step).
//   angles        the angles at pins B and C and at D are measured between vectors with atan2 of the cross and dot products.
//   arc of pin B  measured as the length of a many-sided polygon along its circle, not as radius times angle.
//   Watt          special.ts intersects two circles in closed form. Here the right bar is swung by bisection until the free ends
//                 of the two bars are one short-link length apart.
//   steering      special.ts uses the cotangent condition. Here the inner wheel's axle line is cut with the rear-axle line to find
//                 the turn centre, and the outer wheel's angle is measured from the outer pivot to that point.
// How far the independence goes: the searches are different computations, not different mathematics; every correct route gives
// the same numbers. The script guards against slips (a wrong branch, a wrong sign, a swapped angle, degrees for radians), not
// against a convention that both sides share. The conventions are restated here by hand from the lesson text:
//   x to the right and y up from the arm pivot D; the handle angle h is counted back from the in-line position, with pin B moving
//   down for h > 0 and up for h < 0 (past the line); pin C lies anticlockwise from pin B as seen from D; the arm turn and the jaw
//   distance are counted from the clamped (in-line) position and are never negative.
// Lengths in millimetres (metres for steering), angles in degrees. Every number here was newly authored for this lesson (chapter SSOT OI-14).
import { readFileSync, writeFileSync } from 'node:fs';

const DEG = Math.PI / 180;
const check = (ok, message) => { if (!ok) throw new Error('M07 content reference: ' + message); };
const near = (a, b, message, tol = 1e-9) => check(Math.abs(a - b) <= tol, `${message}: ${a} against ${b}`);
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = (p) => Math.hypot(p[0], p[1]);
/** The angle between two vectors, 0 to 180 degrees. */
const between = (u, v) => Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / DEG;
/** The direction of a vector from the x axis, degrees. */
const dir = (p) => Math.atan2(p[1], p[0]) / DEG;
/** Bisection for an increasing function g on [lo, hi] with g(lo) <= 0 <= g(hi). */
function rootOf(g, lo, hi, what) {
  check(g(lo) <= 1e-12 && g(hi) >= -1e-12, what + ': no root in the range');
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (g(mid) < 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

// The clamps, restated by hand from content.ts. "bench" is the Experiment's clamp (station.ts DIMS, in millimetres).
// A: handle pivot. a: handle crank AB. b: link BC. c: pin C in the arm's own frame, which is turned half a turn at the clamped position. jaw: D to J.
const CLAMPS = {
  bench: { A: [83, 20], a: 32, b: 81, c: [30, -20], jaw: 105 },
  P: { A: [88, 24], a: 34, b: 86, c: [32, -24], jaw: 110 },
  Q: { A: [70, 10], a: 27, b: 67, c: [24, -10], jaw: 90 },
  S: { A: [80, 21], a: 30, b: 78, c: [28, -21], jaw: 100 },
  T: { A: [87, 14], a: 38, b: 97, c: [48, -14], jaw: 125 },
  U: { A: [84, 15], a: 32, b: 88, c: [36, -15], jaw: 115 },
};

/** Pin B on its circle about A: h degrees back from the in-line direction, which points from A to the clamped place of C. */
function pinB(d, h) {
  const clamped = [-d.c[0], -d.c[1]], inLine = Math.atan2(clamped[1] - d.A[1], clamped[0] - d.A[0]), at = inLine + h * DEG;
  return [d.A[0] + d.a * Math.cos(at), d.A[1] + d.a * Math.sin(at)];
}
/** One position of a clamp, by the search described above. */
function pose(d, h) {
  const r = len(d.c), B = pinB(d, h), DB = len(B), dirDB = Math.atan2(B[1], B[0]);
  const Cat = (psi) => [r * Math.cos(dirDB + psi), r * Math.sin(dirDB + psi)];
  const psi = rootOf((x) => len(sub(B, Cat(x))) - d.b, 0, Math.PI, 'clamp cannot be assembled'), C = Cat(psi);
  near(len(sub(B, C)), d.b, 'the link kept its length', 1e-9);
  near(len(C), r, 'pin C stayed on its circle', 1e-9);
  const clamped = [-d.c[0], -d.c[1]], turn = Math.abs(dir(clamped) - dir(C));
  check(turn < 180, 'arm turn out of range');
  return { B, C, DB, dirDB: dirDB / DEG, atD: psi / DEG, dirDC: dir(C), dead: dir(clamped), turn, s: d.jaw * turn * DEG,
    beta: between(sub(d.A, B), sub(C, B)), zeta: between(sub(B, C), sub([0, 0], C)), AC: len(sub(d.A, C)) };
}
// Second route for the pose, as a cross-check inside this script: the arm frame is turned from its clamped half turn until the link fits.
function poseByTurning(d, h) {
  const B = pinB(d, h), Cat = (t) => [d.c[0] * Math.cos(t) - d.c[1] * Math.sin(t), d.c[0] * Math.sin(t) + d.c[1] * Math.cos(t)];
  const g = (t) => len(sub(B, Cat(t))) - d.b;
  if (Math.abs(h) < 1e-12) return 0;
  let hi = Math.PI, lo = Math.PI;
  for (let k = 0; ; k++) { check(k < 8000, 'second route found no position'); lo -= 0.0005; if (g(lo) < 0) break; hi = lo; }
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (g(mid) < 0) lo = mid; else hi = mid; }
  return (Math.PI - (lo + hi) / 2) / DEG;
}
function checkedPose(d, h) {
  const p = pose(d, h);
  near(p.turn, poseByTurning(d, h), `the two routes agree at ${h} degrees`, 1e-7);
  return p;
}
/** Arm degrees for each handle degree, measured: central differences at two step sizes and one Richardson step. */
function rate(d, h) {
  const slope = (e) => (pose(d, h + e).turn - pose(d, h - e).turn) / (2 * e), step = 0.02;
  return Math.abs((4 * slope(step / 2) - slope(step)) / 3);
}
/** The distance pin B has moved along its circle from the in-line position, measured as a polygon of many short sides. */
function swingOf(d, h) {
  const N = 4000; let total = 0, last = pinB(d, 0);
  for (let i = 1; i <= N; i++) { const next = pinB(d, (h * i) / N); total += len(sub(next, last)); last = next; }
  return total;
}
function windowOf(d, from, to) {
  const start = checkedPose(d, from), end = checkedPose(d, to);
  return { t1: start.turn, t2: end.turn, turn: Math.abs(start.turn - end.turn), travel: Math.abs(start.s - end.s) };
}

const SOLVERS = {
  /** Parts of the swing: the arm readings at both ends, the arm turn and the jaw travel. */
  arc: (c) => ({ windows: c.windows.map(([from, to]) => windowOf(CLAMPS[c.clamp], from, to)) }),
  /** One or more positions: the two angles, the rates, the estimate for a small turn and the travel measured over that small turn. */
  rate: (c) => ({ at: c.at.map((h) => {
    const d = CLAMPS[c.clamp], p = checkedPose(d, h), n = rate(d, h), perDeg = d.jaw * n * DEG;
    return { beta: p.beta, zeta: p.zeta, n, perDeg, about: perDeg * c.small, actual: windowOf(d, h + c.small / 2, h - c.small / 2).travel };
  }) }),
  /** The in-line distance and the distance a little out of line. plus: the cosine rule with the wrong sign (a named slip). */
  line: (c) => {
    const d = CLAMPS[c.clamp], p = checkedPose(d, c.h), line = checkedPose(d, 0);
    near(line.beta, 180, 'the links are in line at the clamped position', 1e-6);
    return { line: line.AC, AC: p.AC, short: line.AC - p.AC, beta: p.beta, swing: swingOf(d, c.h), BC: len(sub(p.B, p.C)),
      plus: Math.sqrt(d.a * d.a + d.b * d.b + 2 * d.a * d.b * Math.cos(p.beta * DEG)) };
  },
  /** The position from the handle angle, step by step. before: the arm turn with the handle the same angle on the other side of the line (a named slip). */
  close: (c) => {
    const d = CLAMPS[c.clamp], p = checkedPose(d, c.h), line = checkedPose(d, 0), out = { Bx: p.B[0], By: p.B[1], DB: p.DB, dirDB: p.dirDB, atD: p.atD, dirDC: p.dirDC, dead: p.dead, turn: p.turn, s: p.s, inLineDB: line.DB };
    return c.h < 0 ? { ...out, before: checkedPose(d, -c.h).turn } : out;
  },
  /** The jaw refitted further out: same links, longer arc. */
  pad: (c) => {
    const d = CLAMPS[c.clamp], w = windowOf(d, c.window[0], c.window[1]), far = windowOf({ ...d, jaw: c.far }, c.window[0], c.window[1]);
    return { t1: w.t1, t2: w.t2, turn: w.turn, travel: w.travel, turnFar: far.turn, travelFar: far.travel };
  },
  /** The toggle position: which points are in line, the angle at B, the rate there, and where the jaw is a little past the line. */
  dead: (c) => {
    const d = CLAMPS[c.clamp], p = checkedPose(d, 0), past = checkedPose(d, -c.past), pts = { A: d.A, B: p.B, C: p.C, D: [0, 0] }, names = Object.keys(pts), inLine = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (let k = j + 1; k < names.length; k++) {
      const u = sub(pts[names[j]], pts[names[i]]), v = sub(pts[names[k]], pts[names[i]]);
      if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-6) inLine.push(names[i] + names[j] + names[k]);
    }
    const perDeg = d.jaw * rate(d, 0) * DEG;
    check(perDeg < 1e-6, 'the jaw is not at rest in the toggle position');
    return { inLine: inLine.join(','), beta: p.beta, perDeg: 0, pastTurn: past.turn, pastS: past.s };
  },
};

// The givens of every figure, reading number and problem, restated by hand from content.ts `cases`.
const CASES = {
  'reading-windows': { kind: 'arc', clamp: 'bench', windows: [[95, 85], [55, 45], [10, 0]] },
  'reading-rate': { kind: 'rate', clamp: 'bench', at: [40, 95, 10], small: 2 },
  'reading-line': { kind: 'line', clamp: 'bench', h: 10 },
  'reading-past': { kind: 'close', clamp: 'bench', h: -5 },
  'recap-transfer': { kind: 'pad', clamp: 'S', window: [50, 40], far: 140 },
  'M07-P013': { kind: 'arc', clamp: 'P', windows: [[60, 50], [20, 10]] },
  'M07-P014': { kind: 'arc', clamp: 'Q', windows: [[100, 90], [45, 35]] },
  'M07-P015': { kind: 'rate', clamp: 'S', at: [40], small: 2 },
  'M07-P016': { kind: 'rate', clamp: 'T', at: [60], small: 3 },
  'M07-P017': { kind: 'line', clamp: 'U', h: 10 },
  'M07-P018': { kind: 'line', clamp: 'P', h: 6 },
  'M07-P019': { kind: 'close', clamp: 'Q', h: 14 },
  'M07-P020': { kind: 'close', clamp: 'S', h: -7 },
  'M07-P021': { kind: 'arc', clamp: 'S', windows: [[30, 20]] },
  'M07-P022': { kind: 'rate', clamp: 'Q', at: [55], small: 2 },
  'M07-P023': { kind: 'rate', clamp: 'P', at: [90, 45, 10], small: 2 },
  'M07-P024': { kind: 'pad', clamp: 'T', window: [55, 45], far: 150 },
  'M07-P025': { kind: 'line', clamp: 'T', h: 15 },
  'M07-P026': { kind: 'dead', clamp: 'U', past: 3 },
  'M07-P027': { kind: 'rate', clamp: 'U', at: [12, 4], small: 2 },
  'M07-P028': { kind: 'close', clamp: 'U', h: 18 },
};

// ---- the two reading models ----
/** Watt's linkage: left bar about O = (0, 0), right bar about Q = (2 bar, -link), both level in the middle position; P is the middle of the short link. */
function watt(bar, link, q) {
  const A = [bar * Math.cos(q * DEG), bar * Math.sin(q * DEG)], Q = [2 * bar, -link], toA = Math.atan2(A[1] - Q[1], A[0] - Q[0]);
  // The free end B of the right bar is swung anticlockwise from the line QA until it is one link length from A (it is straight below A in the middle position).
  const Bat = (x) => [Q[0] + bar * Math.cos(toA + x), Q[1] + bar * Math.sin(toA + x)];
  const swing = rootOf((x) => len(sub(A, Bat(x))) - link, 0, Math.PI, 'Watt linkage cannot be assembled'), B = Bat(swing);
  near(len(sub(A, B)), link, 'the short link kept its length');
  return { along: (A[1] + B[1]) / 2 + link / 2, stray: (A[0] + B[0]) / 2 - bar };
}
const WATT = { bar: 120, link: 50, near: 10, far: 20 }, STEER = { pivots: 1.2, wheelbase: 2.7, inner: 35 };
function wattNumbers(w) {
  const middle = watt(w.bar, w.link, 0);
  near(middle.along, 0, 'P starts on its line'); near(middle.stray, 0, 'P starts on its line');
  let stray = 0;
  for (let q = -w.near; q <= w.near; q++) stray = Math.max(stray, Math.abs(watt(w.bar, w.link, q).stray));
  return { travel: watt(w.bar, w.link, w.near).along - watt(w.bar, w.link, -w.near).along, stray, far: Math.abs(watt(w.bar, w.link, w.far).stray), up: watt(w.bar, w.link, w.near).along, down: watt(w.bar, w.link, -w.near).along };
}
/** Steering: a left turn seen from above. Inner (left) front pivot at (0, L), outer at (w, L), rear-axle line y = 0. */
function steering(s) {
  // The inner wheel is turned `inner` degrees to the left, so its axle line leaves the pivot at that angle below the leftward direction.
  // March along it to the rear-axle line by bisection on the distance travelled.
  const along = [-Math.cos(s.inner * DEG), -Math.sin(s.inner * DEG)], pivot = [0, s.wheelbase];
  const reach = rootOf((t) => -(pivot[1] + t * along[1]), 0, 1000, 'the inner axle line misses the rear-axle line');
  const centre = [pivot[0] + reach * along[0], pivot[1] + reach * along[1]];
  near(centre[1], 0, 'the turn centre is on the rear-axle line');
  // The outer wheel's axle line must pass through the same point: its angle below the leftward direction, measured from the outer pivot.
  const fromOuter = sub(centre, [s.pivots, s.wheelbase]), outer = Math.atan2(-fromOuter[1], -fromOuter[0]) / DEG;
  check(outer > 0 && outer < s.inner, 'the outer wheel turns less than the inner wheel');
  return { outer, centre: -centre[0] };
}

const tidy = (v) => (typeof v === 'number' ? (Math.abs(v) < 5e-10 ? 0 : Number(v.toFixed(9))) : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v);
function build() {
  for (const [key, d] of Object.entries(CLAMPS)) near(len(sub(d.A, [-d.c[0], -d.c[1]])), d.a + d.b, `clamp ${key} is in line at its clamped position`);
  const cases = {};
  for (const [id, input] of Object.entries(CASES)) cases[id] = { input, expected: tidy(SOLVERS[input.kind](input)) };
  return { schemaVersion: 1, unit: 'mm and degrees (metres for steering)', note: 'Independent reference for the M07 written sections. No production code is used. Regenerate with --write.',
    clamps: CLAMPS, cases, watt: { input: WATT, expected: tidy(wattNumbers(WATT)) }, steering: { input: STEER, expected: tidy(steering(STEER)) } };
}

const result = build(), file = new URL('./content-reference.json', import.meta.url);
if (process.argv.includes('--write')) { writeFileSync(file, JSON.stringify(result, null, 2) + '\n'); console.log('Wrote content-reference.json'); }
else if (process.argv.includes('--check')) {
  const stored = JSON.parse(readFileSync(file, 'utf8'));
  const compare = (a, b, path) => {
    if (typeof a === 'number' && typeof b === 'number') { check(Math.abs(a - b) <= 1e-9, path + ' differs'); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { check(JSON.stringify(Object.keys(a)) === JSON.stringify(Object.keys(b)), path + ' keys differ'); for (const k of Object.keys(a)) compare(a[k], b[k], path + '.' + k); return; }
    check(a === b, path + ' differs');
  };
  compare(result, stored, 'reference');
  console.log('M07 content reference check passed: ' + Object.keys(result.cases).length + ' cases');
} else console.log(JSON.stringify(result, null, 2));
