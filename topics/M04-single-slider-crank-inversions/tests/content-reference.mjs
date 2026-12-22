// Independent reference for the M04 written sections (Concepts examples, Solved problems, Assessment).
// Dependency-free Node. It does NOT import the production model (../model.ts) or the content (../content.ts).
//
//   node topics/M04-single-slider-crank-inversions/tests/content-reference.mjs           print the reference as JSON
//   node topics/M04-single-slider-crank-inversions/tests/content-reference.mjs --check   compare with content-reference.json (exit 1 on a difference)
//   node topics/M04-single-slider-crank-inversions/tests/content-reference.mjs --write   rewrite content-reference.json
//
// Routes, each different from the model's:
//   1. Position: the point B is found on the line of stroke by bisection, as the point beyond the foot of the perpendicular from A whose
//      measured distance from A is the rod length. No closed form is used. (The model takes x = r cos(theta) + sqrt(l^2 - h^2).)
//   2. Each pose found that way must also satisfy the cosine rule in triangle OAB, l^2 = r^2 + x^2 - 2 r x cos(theta),
//      which is a second statement of the geometry that the bisection never used.
//   3. Dead centres and stroke: a numerical search for the largest and the smallest x over one turn (scan, then golden section).
//      (The model uses the in-line closed form l + r and l - r.)
//   4. The marked choices are stated here as the option's words, chosen from the computed numbers, not as an index.
// Units: millimetres and degrees, as the learner sees them. The givens below are typed here a second time, on purpose.
// This is a reproducible check of arithmetic. It is not faculty approval of the problems.
import { readFileSync, writeFileSync } from 'node:fs';

const RAD = Math.PI / 180;
const fail = (message) => { throw new Error('M04 content reference: ' + message); };

function pose(r, l, deg) {
  const t = deg * RAD, ay = r * Math.sin(t), ax = r * Math.cos(t);
  if (Math.abs(ay) >= l) fail(`rod ${l} cannot reach the line of stroke at ${deg} degrees`);
  // B = (x, 0) lies on the piston side of C = (ax, 0). The distance AB grows steadily from |ay| at C to more than l at ax + 2 l.
  const gap = (x) => Math.hypot(x - ax, ay) - l;
  let lo = ax, hi = ax + 2 * l;
  if (!(gap(lo) < 0 && gap(hi) > 0)) fail(`no bracket for the piston pin at ${deg} degrees`);
  // Halve the bracket until it cannot be halved again in double precision.
  for (;;) { const m = (lo + hi) / 2; if (m <= lo || m >= hi) break; if (gap(m) < 0) lo = m; else hi = m; }
  const x = (lo + hi) / 2;
  const cosineRule = r * r + x * x - 2 * r * x * Math.cos(t) - l * l;
  if (Math.abs(cosineRule) > 1e-9 * l * l) fail(`cosine rule residual ${cosineRule} mm^2 at ${deg} degrees`);
  return { oc: ax, ac: Math.abs(ay), cb: x - ax, x };
}
/** Largest (sign = 1) or smallest (sign = -1) piston distance over one turn, found by search. */
function extreme(r, l, sign) {
  const value = (deg) => sign * pose(r, l, deg).x;
  let best = 0, top = value(0);
  for (let k = 1; k < 3600; k++) { const v = value(k / 10); if (v > top) { top = v; best = k / 10; } }
  let lo = best - 0.1, hi = best + 0.1;
  const g = (Math.sqrt(5) - 1) / 2;
  while (hi - lo > 1e-7) {
    const a = hi - g * (hi - lo), b = lo + g * (hi - lo);
    if (value(a) > value(b)) hi = b; else lo = a;
  }
  const deg = (lo + hi) / 2;
  return { x: sign * value(deg), deg: ((deg % 360) + 360) % 360 };
}
function travel(r, l) {
  if (!(l > r)) fail(`rod ${l} is not longer than crank ${r}`);
  const far = extreme(r, l, 1), near = extreme(r, l, -1);
  // The search must land on the two in-line poses, within the resolution of a golden-section search.
  const off = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  if (off(far.deg, 0) > 1e-4 || off(near.deg, 180) > 1e-4) fail(`extremes at ${far.deg} and ${near.deg} degrees`);
  return { far: far.x, near: near.x, stroke: far.x - near.x, mid: (far.x + near.x) / 2 };
}

function build() {
  // Concepts example (lesson.ts EXAMPLE): crank 35, rod 125, crank angle 40 degrees.
  const ex = { r: 35, l: 125, deg: 40 }, exPose = pose(ex.r, ex.l, ex.deg), exEnds = travel(ex.r, ex.l), exQuarter = pose(ex.r, ex.l, 90);
  const example = { given: ex, oc: exPose.oc, ac: exPose.ac, cb: exPose.cb, x: exPose.x, far: exEnds.far, near: exEnds.near, stroke: exEnds.stroke, mid: exEnds.mid,
    quarterX: exQuarter.x, pastMid: exEnds.mid - exQuarter.x, firstQuarter: exEnds.far - exQuarter.x, secondQuarter: exQuarter.x - exEnds.near };

  const problems = {};
  // Worked 1: crank 45, rod 165, 60 degrees.
  { const g = { r: 45, l: 165, deg: 60 }, p = pose(g.r, g.l, g.deg); problems['M04-P101'] = { given: g, answers: { oc: p.oc, ac: p.ac, cb: p.cb, x: p.x } }; }
  // Practice 1: crank 32, rod 115, 130 degrees.
  { const g = { r: 32, l: 115, deg: 130 }, p = pose(g.r, g.l, g.deg); problems['M04-P102'] = { given: g, answers: { ac: p.ac, cb: p.cb, x: p.x } }; }
  // Worked 2: crank 55, rod 185; the quarter turn is 90 degrees.
  { const g = { r: 55, l: 185, deg: 90 }, e = travel(g.r, g.l), q = pose(g.r, g.l, g.deg);
    problems['M04-P103'] = { given: g, answers: { far: e.far, near: e.near, stroke: e.stroke, mid: e.mid, quarter: q.x, past: e.mid - q.x } }; }
  // Practice 2: stroke 96, rod 172. The crank is found by search: the crank whose searched stroke is 96.
  { const g = { stroke: 96, l: 172 }; let lo = 20, hi = 120;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (travel(m, g.l).stroke < g.stroke) lo = m; else hi = m; }
    const crank = (lo + hi) / 2, e = travel(crank, g.l);
    problems['M04-P104'] = { given: g, answers: { crank, far: e.far, near: e.near } }; }
  // Question 1: crank 38, rod 135, 75 degrees. The rod: one end on a circle, the other on a line (third option).
  { const g = { r: 38, l: 135, deg: 75 }, p = pose(g.r, g.l, g.deg); problems['M04-P105'] = { given: g, answers: { rod: 2, ac: p.ac, x: p.x },
      choices: { rod: 'One end goes round a circle and the other end slides along a line.' } }; }
  // Question 2: crank 52, rod 178, 215 degrees. Options: 0 nearer the crank than mid-stroke, 1 further, 2 exactly at mid-stroke.
  { const g = { r: 52, l: 178, deg: 215 }, p = pose(g.r, g.l, g.deg), e = travel(g.r, g.l);
    const half = Math.abs(p.x - e.mid) < 1e-6 ? 2 : p.x < e.mid ? 0 : 1;
    const where = half === 2 ? 'Exactly at mid-stroke' : half === 0 ? 'Between mid-stroke and the folded dead centre, nearer the crank' : 'Between mid-stroke and the extended dead centre, further from the crank';
    problems['M04-P106'] = { given: g, answers: { x: p.x, half }, midStroke: e.mid, choices: { half: where } }; }
  // Question 3: crank 58, rod 205; then a crank 10 longer. Options state a gain of 0, 10 or 20.
  { const g = { r: 58, l: 205, longer: 10 }, e = travel(g.r, g.l), gain = travel(g.r + g.longer, g.l).stroke - e.stroke, options = [0, 10, 20];
    const longer = options.findIndex((o) => Math.abs(o - gain) < 1e-6);
    if (longer < 0) fail(`gain ${gain} is not an option`);
    problems['M04-P107'] = { given: g, answers: { far: e.far, near: e.near, stroke: e.stroke, longer }, gain,
      choices: { longer: Math.abs(gain) < 1e-6 ? 'It stays the same.' : `It grows by ${gain.toFixed(0)} mm.` } }; }
  // Question 4: piston pin 231 from the pivot at one end and 143 at the other. Crank and rod found by a two-step search.
  { const g = { far: 231, near: 143 }; let rod = 0, crank = 0, lo = 20, hi = 120;
    for (let i = 0; i < 60; i++) { crank = (lo + hi) / 2; rod = g.far - crank; if (travel(crank, rod).near > g.near) lo = crank; else hi = crank; }
    const e = travel(crank, rod);
    if (Math.abs(e.far - g.far) > 1e-9 || Math.abs(e.near - g.near) > 1e-9) fail('question 4 does not reproduce its givens');
    problems['M04-P108'] = { given: g, answers: { stroke: e.stroke, crank, rod } }; }

  // Hand checks that need no code: a 3-4-5 style triangle and the in-line poses.
  const near = (a, b, m) => { if (Math.abs(a - b) > 1e-9) fail(`${m}: ${a} / ${b}`); };
  near(example.quarterX, 120, '35-120-125 triangle'); near(example.far, 160, 'example extended'); near(example.near, 90, 'example folded');
  near(problems['M04-P103'].answers.stroke, 110, 'worked 2 stroke'); near(problems['M04-P104'].answers.crank, 48, 'practice 2 crank');
  near(problems['M04-P108'].answers.crank, 44, 'question 4 crank'); near(problems['M04-P108'].answers.rod, 187, 'question 4 rod');
  near(pose(45, 165, 60).oc, 22.5, 'worked 1 OC');

  return { schemaVersion: 1, topicId: 'M04',
    source: 'content-reference.mjs: piston pin found on the line of stroke by bisection, cosine-rule check, searched dead centres. Millimetres and degrees. Independent of model.ts. Draft; not faculty-approved.',
    example, problems };
}

const result = build(), file = new URL('./content-reference.json', import.meta.url);
function compare(a, b, path) {
  if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-11 + 1e-11 * Math.abs(b)) fail(`${path}: ${a} is not ${b}`); return; }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    if (JSON.stringify(Object.keys(a)) !== JSON.stringify(Object.keys(b))) fail(`${path}: keys differ`);
    for (const k of Object.keys(a)) compare(a[k], b[k], `${path}.${k}`);
    return;
  }
  if (a !== b) fail(`${path}: ${a} is not ${b}`);
}
if (process.argv.includes('--write')) { writeFileSync(file, JSON.stringify(result, null, 1) + '\n'); console.log('Wrote content-reference.json'); }
else if (process.argv.includes('--check')) { compare(result, JSON.parse(readFileSync(file, 'utf8')), 'reference'); console.log('M04 content reference check passed:', Object.keys(result.problems).length, 'problems'); }
else console.log(JSON.stringify(result, null, 1));
