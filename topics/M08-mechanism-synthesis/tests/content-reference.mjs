// Test-only reference for the M08 written sections (Overview, Concepts, Solved problems, Assessment, Recap).
// Dependency-free: Node built-ins only, and no import of the production model (model.ts), of pegs.ts or of content.ts.
//   node topics/M08-mechanism-synthesis/tests/content-reference.mjs           prints the reference as JSON
//   node topics/M08-mechanism-synthesis/tests/content-reference.mjs --check   compares it with content-reference.json
//   node topics/M08-mechanism-synthesis/tests/content-reference.mjs --write   rewrites content-reference.json
// Route, different from model.ts (which crosses two unit-normal centre lines in floating point and reads the turn with atan2):
//   every given is a whole number of millimetres, so the whole calculation is done in exact fractions (BigInt numerator and
//   denominator) and turned into a decimal only at the very end.
//   pivot     the two conditions "as far from A1 as from A2" and "as far from B1 as from B2", written with squared distances,
//             are two linear equations in whole numbers. They are solved by Cramer's rule. A determinant of zero is reported as
//             "no pivot" (the blade only slides), never divided by.
//   turn      cosine = (d1 . d2) / |d1|^2 and sine = (d1 x d2) / |d1|^2 of the two blade directions: exact fractions.
//   proof     the two marks are turned about the pivot with that exact cosine and sine and must land EXACTLY on A2 and B2.
//             So a keyed pivot and turn are proved to meet the positions asked for, and the nonzero determinant proves that no
//             other point does.
//   miss      a mark is turned about the wrong peg with the same exact cosine and sine; the miss is the distance from where it
//             lands to its target. The rule miss = 2 sin(turn/2) x d is not used; it is checked against this in exact
//             arithmetic, as miss^2 = (2 - 2 cos) d^2.
// How far the independence goes: the script is independent of the production code and takes another route (exact equations and
// an exact rotation, against floating-point line crossing). It rests on the same geometry. It guards against slips (a swapped
// mark, a wrong sign, a wrong factor of two, a midpoint in place of a crossing), not against a convention both sides share.
// The conventions (x across to the right, y up, anticlockwise positive, mark A first) are restated here by hand.
// Every number here was newly authored for this lesson (chapter SSOT OI-14). No case repeats the two cases of the Experiment.
import { readFileSync, writeFileSync } from 'node:fs';

const check = (ok, message) => { if (!ok) throw new Error('M08 content reference: ' + message); };

// ---- exact fractions ----
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const F = (n, d = 1n) => { check(d !== 0n, 'division by zero'); const g = gcd(n, d) || 1n, s = d < 0n ? -1n : 1n; return { n: (s * n) / g, d: (s * d) / g }; };
const I = (v) => { check(Number.isInteger(v), `not a whole number: ${v}`); return F(BigInt(v)); };
const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => F(a.n * b.n, a.d * b.d), div = (a, b) => F(a.n * b.d, a.d * b.n);
const eq = (a, b) => a.n === b.n && a.d === b.d, zero = (a) => a.n === 0n;
const num = (a) => Number(a.n) / Number(a.d);
const P = (p) => [I(p[0]), I(p[1])];
const minus = (p, q) => [sub(p[0], q[0]), sub(p[1], q[1])];
const dot = (u, v) => add(mul(u[0], v[0]), mul(u[1], v[1])), cross = (u, v) => sub(mul(u[0], v[1]), mul(u[1], v[0]));
const dist2 = (p, q) => { const d = minus(p, q); return dot(d, d); };
const dist = (p, q) => Math.sqrt(num(dist2(p, q)));
const same = (p, q) => eq(p[0], q[0]) && eq(p[1], q[1]);
const out = (p) => [num(p[0]), num(p[1])];
/** X turned about C with an exact cosine and sine. */
const turned = (C, X, c, s) => { const d = minus(X, C); return [add(C[0], sub(mul(c, d[0]), mul(s, d[1]))), add(C[1], add(mul(s, d[0]), mul(c, d[1])))]; };

/** "As far from X1 as from X2" as a x + b y = c in whole numbers with no common factor and the first nonzero coefficient positive. Also the unreduced form 2(x2 - x1) x + 2(y2 - y1) y = x2^2 + y2^2 - x1^2 - y1^2 and the number it was divided by. */
function equalReach(X1, X2) {
  const raw = [2 * (X2[0] - X1[0]), 2 * (X2[1] - X1[1]), X2[0] ** 2 + X2[1] ** 2 - X1[0] ** 2 - X1[1] ** 2];
  let g = Number(gcd(gcd(BigInt(raw[0]), BigInt(raw[1])), BigInt(raw[2])));
  if (raw[0] < 0 || (raw[0] === 0 && raw[1] < 0)) g = -g;
  return { raw, by: g, line: raw.map((v) => v / g) };
}

function blade(c) {
  const A1 = P(c.A1), B1 = P(c.B1), A2 = P(c.A2), B2 = P(c.B2);
  const d1 = minus(B1, A1), d2 = minus(B2, A2), len2 = dot(d1, d1);
  check(!zero(len2) && eq(len2, dot(d2, d2)), 'the blade must keep its length');
  check(!same(A1, A2) && !same(B1, B2), 'both marks must move');
  const cos = div(dot(d1, d2), len2), sin = div(cross(d1, d2), len2);
  check(eq(add(mul(cos, cos), mul(sin, sin)), I(1)), 'cosine and sine of the turn');
  const ea = equalReach(c.A1, c.A2), eb = equalReach(c.B1, c.B2);
  const [a1, b1, c1] = ea.line.map(I), [a2, b2, c2] = eb.line.map(I), det = sub(mul(a1, b2), mul(a2, b1));
  const e = {
    blade: Math.sqrt(num(len2)), turn: (Math.atan2(num(sin), num(cos)) * 180) / Math.PI, cos: num(cos), sin: num(sin),
    midA: [(c.A1[0] + c.A2[0]) / 2, (c.A1[1] + c.A2[1]) / 2], midB: [(c.B1[0] + c.B2[0]) / 2, (c.B1[1] + c.B2[1]) / 2],
    middle: [(c.A1[0] + c.A2[0] + c.B1[0] + c.B2[0]) / 4, (c.A1[1] + c.A2[1] + c.B1[1] + c.B2[1]) / 4],
    chordA: dist(A1, A2), chordB: dist(B1, B2), lineA: ea.line, rawA: ea.raw, byA: ea.by, lineB: eb.line, rawB: eb.raw, byB: eb.by,
    lean: [c.B2[0] - c.A2[0], c.B2[1] - c.A2[1]], first: [c.B1[0] - c.A1[0], c.B1[1] - c.A1[1]],
  };
  e.size = Math.abs(e.turn);
  e.way = zero(sin) && num(cos) > 0 ? 'none' : zero(sin) ? 'half' : num(sin) > 0 ? 'anticlockwise' : 'clockwise';
  if (zero(det)) {
    // Parallel centre lines. They are the same line only if the two equations agree; for a blade that only slides they do not.
    check(e.way === 'none', 'a blade whose centre lines are parallel must be a pure slide in this lesson');
    check(!eq(mul(c1, b2), mul(c2, b1)) || !eq(mul(c1, a2), mul(c2, a1)), 'the two centre lines must be different lines');
    return { ...e, pivots: 'none' };
  }
  const C = [div(sub(mul(c1, b2), mul(c2, b1)), det), div(sub(mul(a1, c2), mul(a2, c1)), det)];
  // The proof: turned about C through the exact turn, both marks land exactly on their targets. With det != 0, C is the only such point.
  check(same(turned(C, A1, cos, sin), A2) && same(turned(C, B1, cos, sin), B2), 'the pivot does not carry the blade to position 2');
  check(eq(dist2(C, A1), dist2(C, A2)) && eq(dist2(C, B1), dist2(C, B2)), 'the pivot is not equally far from the two places of a mark');
  Object.assign(e, { pivots: 'one', pivot: out(C), armA: dist(C, A1), armB: dist(C, B1), rate: Math.sqrt(num(sub(I(2), mul(I(2), cos)))) });
  // The chord of each mark is 2 r sin(turn / 2): the same rate, checked exactly.
  check(eq(dist2(A1, A2), mul(sub(I(2), mul(I(2), cos)), dist2(C, A1))), 'chord of mark A');
  const peg = (p) => {
    const X = P(p), landA = turned(X, A1, cos, sin), landB = turned(X, B1, cos, sin), mA = dist2(landA, A2), mB = dist2(landB, B2);
    check(eq(mA, mB), 'after the full turn both marks miss by the same distance');
    check(eq(mA, mul(sub(I(2), mul(I(2), cos)), dist2(X, C))), 'miss^2 = (2 - 2 cos) d^2');
    const onA = eq(dist2(X, A1), dist2(X, A2)), onB = eq(dist2(X, B1), dist2(X, B2));
    check((onA && onB) === same(X, C), 'only the pivot is on both centre lines');
    return { at: p, d: dist(X, C), miss: Math.sqrt(num(mA)), landA: out(landA), landB: out(landB), toA1: dist(X, A1), toA2: dist(X, A2), toB1: dist(X, B1), toB2: dist(X, B2), carries: onA && onB ? 'both' : onA ? 'A' : onB ? 'B' : 'neither' };
  };
  if (c.peg) Object.assign(e, { peg: peg(c.peg) });
  if (c.pegs) Object.assign(e, { pegs: c.pegs.map(peg) });
  if (c.mark) Object.assign(e, { mark: out(turned(C, P(c.mark), cos, sin)) });
  if (c.options) {
    // The suggested pegs of a "which peg" question: which one lands both marks. Exactly one may.
    const hits = Object.entries(c.options).filter(([, p]) => { const X = [F(BigInt(Math.round(p[0] * 4)), 4n), F(BigInt(Math.round(p[1] * 4)), 4n)]; return eq(dist2(X, A1), dist2(X, A2)) && eq(dist2(X, B1), dist2(X, B2)); }).map(([k]) => k);
    check(hits.length === 1, 'exactly one suggested peg must be the pivot');
    Object.assign(e, { right: hits[0] });
  }
  return e;
}

/** One mark only: pegs on the centre line of its move, t from the midpoint, positive to the left of the move. The reach comes from Pythagoras on the half move and t. */
function move(c) {
  const dx = c.A2[0] - c.A1[0], dy = c.A2[1] - c.A1[1], l = Math.hypot(dx, dy), mid = [(c.A1[0] + c.A2[0]) / 2, (c.A1[1] + c.A2[1]) / 2];
  const pegs = c.offsets.map((t) => {
    const at = [mid[0] - (t * dy) / l, mid[1] + (t * dx) / l], reach = Math.sqrt((l / 2) ** 2 + t * t);
    check(Math.abs(Math.hypot(at[0] - c.A1[0], at[1] - c.A1[1]) - reach) < 1e-9 && Math.abs(Math.hypot(at[0] - c.A2[0], at[1] - c.A2[1]) - reach) < 1e-9, 'a peg on the centre line is equally far from both places');
    return { t, at, reach };
  });
  return { length: l, mid, pegs };
}

// The givens of every figure and problem, restated by hand from the lesson (content.ts). Millimetres.
const cases = {
  'figure-line': { kind: 'move', A1: [-25, -10], A2: [15, 20], offsets: [0, 25, -50] },
  'figure-pivot': { kind: 'blade', A1: [36, -4], B1: [36, 35], A2: [-4, 4], B2: [-40, 19] },
  'figure-miss': { kind: 'blade', A1: [36, -4], B1: [36, 35], A2: [-4, 4], B2: [-40, 19], peg: [5, -18] },
  'figure-slide': { kind: 'blade', A1: [-35, -20], B1: [-35, 10], A2: [5, 0], B2: [5, 30] },
  'recap-transfer': { kind: 'blade', A1: [20, 0], B1: [45, 0], A2: [0, 40], B2: [0, 65] },
  'M08-P013': { kind: 'blade', A1: [25, 30], B1: [15, 0], A2: [-15, 30], B2: [15, 20] },
  'M08-P014': { kind: 'blade', A1: [5, -10], B1: [15, 30], A2: [-25, -10], B2: [15, -20] },
  'M08-P015': { kind: 'blade', A1: [-30, -10], B1: [-30, 25], A2: [-16, 12], B2: [5, 40] },
  'M08-P016': { kind: 'blade', A1: [24, -2], B1: [-2, -2], A2: [-12, 26], B2: [-22, 2] },
  'M08-P017': { kind: 'blade', A1: [0, -5], B1: [30, -5], A2: [-13, -14], B2: [11, -32], peg: [-11, -3] },
  'M08-P018': { kind: 'blade', A1: [30, -20], B1: [45, 0], A2: [34, 28], B2: [9, 28], peg: [13, -4] },
  'M08-P019': { kind: 'blade', A1: [25, -25], B1: [50, 0], A2: [7, -1], B2: [-10, 30], peg: [3, -21] },
  'M08-P020': { kind: 'blade', A1: [-30, 20], B1: [-55, 20], A2: [18, 24], B2: [33, 44], peg: [0, -2] },
  'M08-P021': { kind: 'blade', A1: [35, 5], B1: [35, 30], A2: [3, 29], B2: [-21, 22] },
  'M08-P022': { kind: 'blade', A1: [-15, 25], B1: [-40, 25], A2: [9, 7], B2: [2, 31], options: { middle: [-11, 22], midA: [-3, 16], pivot: [-15, 0], midB: [-19, 28] } },
  'M08-P023': { kind: 'blade', A1: [0, 10], B1: [0, 35], A2: [45, -5], B2: [60, -25] },
  'M08-P024': { kind: 'blade', A1: [-15, 0], B1: [-15, -25], A2: [5, 40], B2: [-20, 40], mark: [5, -15] },
  'M08-P025': { kind: 'blade', A1: [20, -20], B1: [20, 5], A2: [-20, 0], B2: [-40, -15], pegs: [[5, 0], [-10, 5]] },
  'M08-P026': { kind: 'blade', A1: [10, 15], B1: [-15, 15], A2: [34, -17], B2: [41, 7], peg: [17, -12] },
  'M08-P027': { kind: 'pair', first: { A1: [40, -30], B1: [40, -5], A2: [38, -16], B2: [31, 8], peg: [-4, -30] }, second: { A1: [20, 0], B1: [20, 30], A2: [-20, 20], B2: [-20, -10], peg: [0, 16] } },
  'M08-P028': { kind: 'blade', A1: [-30, -10], B1: [-30, 20], A2: [10, 5], B2: [10, 35] },
};

function expected(c) {
  if (c.kind === 'move') return move(c);
  if (c.kind === 'pair') return { first: blade(c.first), second: blade(c.second) };
  return blade(c);
}
function build() {
  const result = {};
  for (const [id, c] of Object.entries(cases)) result[id] = { input: c, expected: expected(c) };
  // The paper of the figures: x from -65 to 65 and y from -55 to 65 mm. Every given point of a drawn case fits it.
  for (const [id, c] of Object.entries(cases)) for (const b of c.kind === 'pair' ? [] : [c]) for (const p of [b.A1, b.A2, b.B1, b.B2, b.peg, b.mark, ...(b.pegs ?? [])].filter(Boolean)) {
    if (id !== 'recap-transfer') check(Math.abs(p[0]) <= 65 && p[1] >= -55 && p[1] <= 65, `${id}: a point is off the paper`);
  }
  return { generator: 'topics/M08-mechanism-synthesis/tests/content-reference.mjs', units: 'millimetres and degrees; x across to the right, y up, anticlockwise positive', cases: result };
}

const text = JSON.stringify(build(), null, 1) + '\n', file = new URL('./content-reference.json', import.meta.url);
if (process.argv.includes('--write')) { writeFileSync(file, text); console.log('written'); }
else if (process.argv.includes('--check')) { check(readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === text, 'content-reference.json is not what this script computes: run it with --write and review the change'); console.log('check passed'); }
else process.stdout.write(text);
