// Test-only reference for the M06 written sections (Solved problems, Assessment and the figures of Concepts).
// Dependency-free: Node built-ins only, and no import of the production model (model.ts) or of content.ts.
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs           prints the reference as JSON
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs --check   compares it with content-reference.json
//   node topics/M06-double-slider-inversions/tests/content-reference.mjs --write   rewrites content-reference.json
// Routes, each different from the closed forms in model.ts (which are a cos q, b sin q, r cos q, r sin q, e cos q, e sin q):
//   trammel    the bar is a rigid rod with one end on each guide. Its ends are found by a numerical search (bisection): the
//              horizontal leg is moved until the rod, whose other leg follows from Pythagoras, makes the stated angle as measured
//              by atan2. This route calls no sine, cosine or tangent. The dot is then the point that divides the rod in the stated
//              ratio (section formula). Width and height are measured on a sweep of the whole turn, not taken as 2a and 2b;
//   yoke       the pin is found on the crank circle by the same search, then projected on the line of travel (yoke position)
//              and on the slot direction (pin position in the slot); the stroke is measured on a sweep, not taken as 2r;
//   Oldham     the disc centre is the crossing of the two slot lines, solved as a 2 by 2 linear system (Cramer's rule), with the
//              slot directions from the tangent of the half angle; the circle is measured as the widest gap between swept
//              centres and the number of trips is counted as a winding number.
// Each trammel and yoke pose is also cross-checked inside this script against a second route (half-angle tangent and a rotation).
// How far the independence goes: the search is a different computation from the closed forms, not different mathematics. atan2
// is the inverse of the same trigonometry, and the half-angle tangent used by the cross-check and by the Oldham route is the
// sine and cosine by another name. The script is independent in its code and its route, not in the theory it rests on.
// A wanted size (a design problem) is found by bisection on the swept size, not by halving.
// What this cannot show: every correct route gives the same numbers, so the script guards against slips (a swapped distance, sine
// for cosine, a wrong sign or quadrant, a wrong factor of two), not against a convention that both sides share. The conventions
// (which end of the bar is a, where 0 degrees is) are restated here by hand from the lesson text.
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
  for (let i = 0; i < 60; i++) { const mid = (low + high) / 2; if (measure(mid) < wanted) low = mid; else high = mid; }
  return (low + high) / 2;
}
/**
 * The two legs [across, up] of a right-angled triangle whose hypotenuse has the given length and stands at the given angle
 * (degrees, anticlockwise from "across"). Found by search: one leg is moved, the other follows from Pythagoras, until atan2
 * reads the angle. The leg that is searched is the shorter one, so the square root stays well conditioned. Signs by quadrant.
 */
function legs(length, deg) {
  const d = ((deg % 360) + 360) % 360, acute = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d;
  const other = (leg) => Math.sqrt(length * length - leg * leg), read = (across, up) => (Math.atan2(up, across) * 180) / Math.PI;
  let across, up;
  if (acute === 0) [across, up] = [length, 0];
  else if (acute === 90) [across, up] = [0, length];
  else if (acute >= 45) { across = length - bisect(0, length, acute, (cut) => read(length - cut, other(length - cut))); up = other(across); }
  else { up = bisect(0, length, acute, (leg) => read(other(leg), leg)); across = other(up); }
  return [d > 90 && d < 270 ? -across : across, d > 180 ? -up : up];
}

/** toV: dot to the pin of slider B (vertical guide). toH: dot to the pin of slider A (horizontal guide). */
function trammelPose(toV, toH, deg) {
  const bar = toV + toH, [across, up] = legs(bar, deg);
  const A = [across, 0], B = [0, up];                                // one end of the rod on each guide
  const P = bar > 0 ? [(toV * A[0] + toH * B[0]) / bar, (toV * A[1] + toH * B[1]) / bar] : [0, 0];   // AP : PB = toH : toV
  near(gap(A, B), bar, 'bar length'); near(gap(A, P), toH, 'dot to slider A'); near(gap(B, P), toV, 'dot to slider B');
  const [c, s] = turn(deg);                                          // second route, as a cross-check
  near(P[0], bar * c - toH * c, 'dot across, second route'); near(P[1], toH * s, 'dot up, second route');
  return { A, B, P };
}
function trammelPath(toV, toH) {
  const points = sweep(1, (d) => trammelPose(toV, toH, d).P);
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
  const mid = trammelPath(input.bar / 2, input.bar / 2), end = trammelPath(input.bar, 0), pose = trammelPose(input.bar / 2, input.bar / 2, 30);
  return { shapeMid: mid.shape, widthMid: mid.width, shapeEnd: end.shape, lengthEnd: end.width, fromB: gap(pose.B, pose.P), fromA: gap(pose.A, pose.P) };
}

const TRAVEL = [1, 0], SLOT = [0, 1];                                // the yoke moves across; its slot stands upright
const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
function yokePose(r, deg) {
  const Q = legs(r, deg), X = dot(Q, TRAVEL), h = dot(Q, SLOT);       // the pin on the crank circle, then its two projections
  const [c, s] = turn(deg);                                          // second route, as a cross-check: the crank turned by a rotation
  near(X, c * r - s * 0, 'yoke position, second route'); near(h, s * r + c * 0, 'pin in the slot, second route');
  return { X, h, Q };
}
const yokeStroke = (r) => spread(sweep(1, (d) => yokePose(r, d).X));
function yoke(input) {
  const r = input.r ?? bisect(5, 120, input.stroke, yokeStroke), pose = yokePose(r, input.deg ?? 0), xs = sweep(1, (d) => yokePose(r, d).X);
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
  'recap-transfer': { machine: 'trammel', width: 150, height: 40 },
  'M06-P011': { machine: 'trammel', toV: 58, toH: 32, deg: 25 },
  'M06-P012': { machine: 'trammel', toV: 57, toH: 28, deg: 70 },
  'M06-P013': { machine: 'trammel', width: 130, height: 70, deg: 50 },
  'M06-P014': { machine: 'trammel', width: 84, height: 84, deg: 125 },
  'M06-P015': { machine: 'yoke', r: 36, deg: 40 },
  'M06-P016': { machine: 'yoke', r: 32, deg: 115 },
  'M06-P017': { machine: 'oldham', e: 18, deg: 25 },
  'M06-P018': { machine: 'oldham', e: 34, deg: 65 },
  'M06-P019': { machine: 'trammel', toV: 48, toH: 22, deg: 35 },
  'M06-P020': { machine: 'trammel', toV: 61, toH: 33 },
  'M06-P021': { machine: 'trammel-pair', bar: 76 },
  'M06-P022': { machine: 'trammel', width: 104, height: 80 },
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
