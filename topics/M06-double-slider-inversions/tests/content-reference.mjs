// Test-only reference for the M06 written sections (Solved problems, Assessment and the figures of Concepts).
// Dependency-free: Node built-ins only, and no import of the production model (model.ts) or of content.ts.
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs           prints the reference as JSON
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs --check   compares it with content-reference.json
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs --write   rewrites content-reference.json
// Routes, each different from the closed forms in model.ts:
//   angles     cosine and sine from the tangent of the half angle, not from Math.cos and Math.sin;
//   trammel    slider A is put on the horizontal guide so that the far end of the bar lands on the vertical guide, the dot is
//              stepped along the bar from A; width and height are measured on a sweep of the whole turn, not taken as 2a and 2b;
//   yoke       the crank vector is turned by a 2 by 2 rotation; the stroke is measured on a sweep, not taken as 2r;
//   Oldham     the disc centre is the crossing of the two slot lines, solved as a 2 by 2 linear system (Cramer's rule); the circle
//              is measured as the widest gap between swept centres and the number of trips is counted as a winding number.
// A wanted size (a design problem) is found by bisection on the swept size, not by halving.
// Lengths in millimetres, angles in degrees. Every number here was newly authored for this lesson (chapter SSOT OI-14).
import { readFileSync, writeFileSync } from 'node:fs';

const TOL = 1e-9;
const check = (ok, message) => { if (!ok) throw new Error('M06 content reference: ' + message); };
const near = (a, b, message, tol = TOL) => check(Math.abs(a - b) <= tol, `${message}: ${a} against ${b}`);
/** [cos, sin] of an angle in degrees, by the half-angle tangent. */
function turn(deg) { const t = Math.tan((deg * Math.PI) / 360); return [(1 - t * t) / (1 + t * t), (2 * t) / (1 + t * t)]; }
const gap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sweep = (step, at) => { const out = []; for (let k = 0; k * step < 360; k++) out.push(at(k * step)); return out; };
const spread = (values) => Math.max(...values) - Math.min(...values);
function bisect(low, high, wanted, measure) {
  for (let i = 0; i < 200; i++) { const mid = (low + high) / 2; if (measure(mid) < wanted) low = mid; else high = mid; }
  return (low + high) / 2;
}

/** toV: dot to the pin of slider B (vertical guide). toH: dot to the pin of slider A (horizontal guide). */
function trammelPose(toV, toH, deg) {
  const [c, s] = turn(deg), bar = toV + toH, along = [-c, s];        // unit vector from A toward B
  const A = [bar * c, 0];                                            // then B = A + bar * along has x = 0
  const B = [A[0] + bar * along[0], A[1] + bar * along[1]], P = [A[0] + toH * along[0], A[1] + toH * along[1]];
  near(B[0], 0, 'slider B is on the vertical guide'); near(gap(A, B), bar, 'bar length');
  near(gap(A, P), toH, 'dot to slider A'); near(gap(B, P), toV, 'dot to slider B');
  return { A, B, P };
}
function trammelPath(toV, toH) {
  const points = sweep(0.5, (d) => trammelPose(toV, toH, d).P);
  const width = spread(points.map((p) => p[0])), height = spread(points.map((p) => p[1]));
  if (width > TOL && height > TOL) for (const p of points) near((2 * p[0] / width) ** 2 + (2 * p[1] / height) ** 2, 1, 'the swept points lie on the ellipse');
  const shape = height <= TOL ? 'line-h' : width <= TOL ? 'line-v' : Math.abs(width - height) <= TOL ? 'circle' : width > height ? 'ellipse-wide' : 'ellipse-tall';
  return { width, height, shape };
}
function trammel(input) {
  let { toV, toH } = input;
  if (input.width !== undefined) {                                   // design: find the two distances that give the wanted path
    toV = bisect(0, 120, input.width, (a) => trammelPath(a, 10).width);
    toH = bisect(0, 120, input.height, (b) => trammelPath(10, b).height);
  }
  const path = trammelPath(toV, toH), pose = trammelPose(toV, toH, input.deg ?? 0);
  return { x: pose.P[0], y: pose.P[1], ...path, toV, toH, bar: gap(pose.A, pose.B) };
}
/** The two paths of one bar: dot at the middle, then dot on the pin of slider A. */
function trammelPair(input) {
  const mid = trammelPath(input.bar / 2, input.bar / 2), end = trammelPath(input.bar, 0);
  return { shapeMid: mid.shape, widthMid: mid.width, shapeEnd: end.shape, lengthEnd: end.width };
}

function yokePose(r, deg) { const [c, s] = turn(deg), Q = [c * r - s * 0, s * r + c * 0]; return { X: Q[0], h: Q[1], Q }; }
const yokeStroke = (r) => spread(sweep(0.5, (d) => yokePose(r, d).X));
function yoke(input) {
  const r = input.r ?? bisect(5, 120, input.stroke, yokeStroke), pose = yokePose(r, input.deg ?? 0), xs = sweep(0.5, (d) => yokePose(r, d).X);
  const up = yokePose(r, 90).X, middle = (Math.max(...xs) + Math.min(...xs)) / 2;
  const mid = Math.abs(up - middle) <= TOL ? 'middle' : Math.abs(up - Math.max(...xs)) <= TOL ? 'right' : 'left';
  near(gap(pose.Q, [0, 0]), r, 'the pin stays on the crank circle');
  return { X: pose.X, h: pose.h, stroke: yokeStroke(r), crank: r, mid, step0to30: yokePose(r, 0).X - yokePose(r, 30).X, step60to90: yokePose(r, 60).X - yokePose(r, 90).X };
}

function oldhamPose(e, deg) {
  const [c, s] = turn(deg), u = [c, s], v = [-s, c];                 // input slot direction, output slot a quarter turn on
  // A + s u = B + t v with A = (0, 0), B = (e, 0):  s u - t v = (e, 0)
  const det = u[0] * -v[1] - -v[0] * u[1], along = (e * -v[1]) / det, across = (u[0] * 0 - u[1] * e) / det;
  const C = [along * u[0], along * u[1]];
  near(gap(C, [e + across * v[0], across * v[1]]), 0, 'the centre is on both slot lines');
  return { C, s: along, t: across };
}
function oldham(input) {
  const { e } = input, deg = input.deg ?? 0, pose = oldhamPose(e, deg), centres = sweep(1, (d) => oldhamPose(e, d).C);
  let circle = 0;
  for (const p of centres) for (const q of centres) circle = Math.max(circle, gap(p, q));
  const M = [centres.reduce((n, p) => n + p[0], 0) / centres.length, centres.reduce((n, p) => n + p[1], 0) / centres.length];
  let wound = 0;
  if (circle > TOL) for (let k = 0; k < centres.length; k++) {
    const p = centres[k], q = centres[(k + 1) % centres.length];
    near(gap(p, M), circle / 2, 'the centre stays on its circle');
    wound += Math.atan2((p[0] - M[0]) * (q[1] - M[1]) - (p[1] - M[1]) * (q[0] - M[0]), (p[0] - M[0]) * (q[0] - M[0]) + (p[1] - M[1]) * (q[1] - M[1]));
  }
  const later = oldhamPose(e, deg + 180).C, still = sweep(1, (d) => oldhamPose(0, d));
  const half = gap(later, pose.C) <= TOL ? 'same' : gap(later, [2 * M[0] - pose.C[0], 2 * M[1] - pose.C[1]]) <= TOL ? 'opposite' : 'other';
  const zero = still.every((p) => gap(p.C, [0, 0]) <= TOL && Math.abs(p.s) <= TOL && Math.abs(p.t) <= TOL) ? 'fixed' : 'circles';
  near(pose.s ** 2 + pose.t ** 2, e * e, 'the two slides and the offset make a right-angled triangle', 1e-7);
  return { s: pose.s, t: pose.t, cx: pose.C[0], cy: pose.C[1], circle, turns: circle > TOL ? String(Math.round(wound / (2 * Math.PI))) : 'none', half, zero, squares: pose.s ** 2 + pose.t ** 2 };
}

// The cases of content.ts and lesson.ts, restated here by hand. tests/content.test.ts fails if the two lists differ.
const CASES = {
  'figure-trammel': { machine: 'trammel', toV: 55, toH: 35, deg: 40 },
  'figure-yoke': { machine: 'yoke', r: 28, deg: 55 },
  'figure-oldham': { machine: 'oldham', e: 24, deg: 35 },
  'recap-transfer': { machine: 'trammel', width: 200, height: 120 },
  'M06-P011': { machine: 'trammel', toV: 58, toH: 32, deg: 25 },
  'M06-P012': { machine: 'trammel', toV: 57, toH: 28, deg: 70 },
  'M06-P013': { machine: 'trammel', width: 130, height: 70, deg: 50 },
  'M06-P014': { machine: 'trammel', width: 84, height: 84, deg: 135 },
  'M06-P015': { machine: 'yoke', r: 36, deg: 40 },
  'M06-P016': { machine: 'yoke', r: 44, deg: 115 },
  'M06-P017': { machine: 'oldham', e: 18, deg: 25 },
  'M06-P018': { machine: 'oldham', e: 34, deg: 60 },
  'M06-P019': { machine: 'trammel', toV: 48, toH: 22, deg: 65 },
  'M06-P020': { machine: 'trammel', toV: 67, toH: 37 },
  'M06-P021': { machine: 'trammel-pair', bar: 76 },
  'M06-P022': { machine: 'trammel', width: 140, height: 96 },
  'M06-P023': { machine: 'yoke', r: 27, deg: 20 },
  'M06-P024': { machine: 'yoke', stroke: 76, deg: 130 },
  'M06-P025': { machine: 'oldham', e: 26, deg: 40 },
  'M06-P026': { machine: 'oldham', e: 14, deg: 30 },
};
const SOLVERS = { trammel, 'trammel-pair': trammelPair, yoke, oldham };
const tidy = (v) => (typeof v === 'number' ? (Math.abs(v) < 1e-12 ? 0 : Number(v.toFixed(9))) : v);
function build() {
  const cases = {};
  for (const [id, input] of Object.entries(CASES)) cases[id] = { input, expected: Object.fromEntries(Object.entries(SOLVERS[input.machine](input)).map(([k, v]) => [k, tidy(v)])) };
  return { schemaVersion: 1, unit: 'mm and degrees', note: 'Independent reference for the M06 written sections. No production code is used. Regenerate with --write.', cases };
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
  console.log('M06 content reference check passed: ' + Object.keys(result.cases).length + ' cases');
} else console.log(JSON.stringify(result, null, 2));
