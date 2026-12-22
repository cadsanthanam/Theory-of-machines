// Test-only independent reference for the M05 written sections (Solved problems and Assessment).
// Node, no dependencies, and it does not import the production model:
//   node topics/M05-quick-return-mechanisms/tests/content-reference.mjs           prints the reference JSON
//   node topics/M05-quick-return-mechanisms/tests/content-reference.mjs --check   compares it with content-reference.json
//
// Method. The production model (model.ts) uses closed forms: alpha = asin(r/d), stroke = 2 L r/d, times from pi +/- 2 alpha.
// This script uses none of them. It writes the ram position x(theta) straight from the joint geometry, differentiates it by the
// chain rule, finds the two angles where dx/dtheta = 0 by bisection, and reads every answer from those two angles:
// the stroke is x at one minus x at the other, the stroke angles are the two arcs between them, the times are those arcs at the
// given steady speed. A design case (find the crank radius for a time ratio) is solved by bisection on the radius.
// Three assessment cases start from times or from two shapers; they are built from the same pieces (see buildReference).
// Inputs are the numbers printed in the learner's problems (mm, rev/min); content.test.ts also checks the printed givens.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TAU = 2 * Math.PI;
const DEG = 180 / Math.PI;

/** Ram position and its derivative with respect to the crank angle. Lengths in mm, theta in rad, counter-clockwise from +x at C. */
function ram(c, theta) {
  const bx = c.r * Math.cos(theta), by = c.d + c.r * Math.sin(theta); // crank pin B; O is the origin, C is d above it
  const dbx = -c.r * Math.sin(theta), dby = c.r * Math.cos(theta);
  const rho = Math.hypot(bx, by), drho = (bx * dbx + by * dby) / rho;
  const px = (c.L * bx) / rho, py = (c.L * by) / rho; // rod pin P on the lever, L from O
  const dpx = (c.L * (dbx * rho - bx * drho)) / (rho * rho), dpy = (c.L * (dby * rho - by * drho)) / (rho * rho);
  // Rail parallel to x at height L (as in the lesson) unless a check asks for another height; ram to the right of P.
  const gap = (c.rail ?? c.L) - py, reach = Math.sqrt(c.rod * c.rod - gap * gap);
  if (!(reach > 0)) throw new Error('rod cannot reach the rail');
  return { x: px + reach, dx: dpx + (gap * dpy) / reach };
}

/** The two reversal angles in [0, 2 pi): sign changes of dx/dtheta, located on a 1 degree scan and refined by bisection. */
function reversals(c) {
  const roots = [];
  for (let i = 0; i < 360; i++) {
    let a = i / DEG, b = (i + 1) / DEG, fa = ram(c, a).dx;
    const fb = ram(c, b).dx;
    if (fa === 0) { roots.push({ theta: a, rising: fb > 0 }); continue; }
    if (fa * fb >= 0) continue;
    const rising = fb > 0; // dx goes from negative to positive: the ram was moving left and now moves right (left end)
    for (let n = 0; n < 200 && b - a > 1e-15; n++) {
      const m = 0.5 * (a + b), fm = ram(c, m).dx;
      if (fa * fm <= 0) b = m; else { a = m; fa = fm; }
    }
    roots.push({ theta: 0.5 * (a + b), rising });
  }
  if (roots.length !== 2 || roots[0].rising === roots[1].rising) throw new Error('expected one left end and one right end');
  const left = roots.find((q) => q.rising).theta, right = roots.find((q) => !q.rising).theta;
  return { left, right };
}

/** Everything a problem asks for, from the two reversal angles. The cut runs from the right end to the left end (ram moving left). */
function forward(c) {
  const { left, right } = reversals(c);
  const cut = (left - right + TAU) % TAU, back = (right - left + TAU) % TAU;
  const turn = 60 / c.rpm, cutTime = (turn * cut) / TAU, backTime = (turn * back) / TAU;
  const xLeft = ram(c, left).x, xRight = ram(c, right).x, stroke = xRight - xLeft;
  // Half the swing of the lever, measured as the bearing of OB at the right end from the upright.
  const bx = c.r * Math.cos(right), by = c.d + c.r * Math.sin(right);
  return {
    given: c,
    alphaDeg: Math.atan2(bx, by) * DEG,
    cutAngleDeg: cut * DEG, returnAngleDeg: back * DEG,
    turnS: turn, cutTimeS: cutTime, returnTimeS: backTime, ratio: cutTime / backTime,
    xLeftMm: xLeft, xRightMm: xRight, strokeMm: stroke,
    meanCutMmPerS: stroke / cutTime, meanReturnMmPerS: stroke / backTime,
    midCutMovesLeft: ram(c, (right + cut / 2) % TAU).dx < 0,
  };
}

/** Distance the ram covers while the crank turns from angle a through the arc "sweep", summed over 2000 small steps (no formula for the stroke). */
function path(c, a, sweep) {
  let sum = 0, before = ram(c, a).x;
  for (let i = 1; i <= 2000; i++) { const x = ram(c, a + (sweep * i) / 2000).x; sum += Math.abs(x - before); before = x; }
  return sum;
}

/** One turn sampled every tenth of a degree: how often the ram reverses and how far apart its two extreme positions are. */
function sweep(c) {
  let reversals = 0, lo = Infinity, hi = -Infinity, before = ram(c, 0).dx;
  for (let i = 1; i <= 3600; i++) {
    const q = ram(c, (i / 3600) * TAU);
    if (q.dx * before < 0) reversals++;
    if (q.dx !== 0) before = q.dx;
    lo = Math.min(lo, q.x); hi = Math.max(hi, q.x);
  }
  return { reversals, travelMm: hi - lo };
}

/** Crank radius that gives the wanted time ratio: bisection on r between 1 and 80 percent of d (the ratio rises with r). */
function design(c) {
  let lo = 0.01 * c.d, hi = 0.8 * c.d;
  const ratio = (r) => forward({ ...c, r }).ratio;
  if (!(ratio(lo) < c.Q && ratio(hi) > c.Q)) throw new Error('time ratio out of reach');
  for (let n = 0; n < 200 && hi - lo > 1e-13 * c.d; n++) {
    const mid = 0.5 * (lo + hi);
    if (ratio(mid) < c.Q) lo = mid; else hi = mid;
  }
  const r = 0.5 * (lo + hi);
  return { ...forward({ ...c, r }), given: c, crankRadiusMm: r };
}

export function buildReference() {
  // Forward cases: pivot distance d, crank radius r, lever length L (O to the rod pin), rod length, crank speed.
  const experiment = { d: 200, r: 100, L: 180, rod: 270, rpm: 30 };
  const P011 = forward(experiment);
  const P012 = forward({ d: 250, r: 90, L: 220, rod: 330, rpm: 40 });
  const P018 = forward({ d: 220, r: 154, L: 160, rod: 280, rpm: 60 });
  // Design cases: the time ratio Q is given and the crank radius is wanted.
  const P013 = design({ d: 240, L: 200, rod: 300, rpm: 45, Q: 1.5 });
  const P014 = design({ d: 180, L: 150, rod: 300, rpm: 20, Q: 3 });
  const P020 = design({ d: 230, L: 250, rod: 400, rpm: 48, Q: 1.25 });
  // P016: the cutting angle is given, so only arithmetic on a steady turn is needed.
  const p016 = { rpm: 50, cutAngleDeg: 225 };
  const turn = 60 / p016.rpm, back = 360 - p016.cutAngleDeg;
  const P016 = { given: p016, returnAngleDeg: back, turnS: turn, cutTimeS: (turn * p016.cutAngleDeg) / 360, returnTimeS: (turn * back) / 360, ratio: p016.cutAngleDeg / back };
  // P015: the two times are given. A steady crank shares out the turn in proportion to time. A shaper with that time ratio is then
  // found by bisection, and the distance the ram covers on each stroke is summed along the path to show the two distances are equal.
  const p015 = { cutTimeS: 0.7, returnTimeS: 0.5 };
  const turn015 = p015.cutTimeS + p015.returnTimeS;
  const built015 = design({ d: experiment.d, L: experiment.L, rod: experiment.rod, rpm: 60 / turn015, Q: p015.cutTimeS / p015.returnTimeS });
  const ends015 = reversals({ ...built015.given, r: built015.crankRadiusMm });
  const P015 = {
    given: p015, turnS: turn015, cutAngleDeg: (360 * p015.cutTimeS) / turn015, returnAngleDeg: (360 * p015.returnTimeS) / turn015, ratio: p015.cutTimeS / p015.returnTimeS,
    builtCutAngleDeg: built015.cutAngleDeg, builtReturnAngleDeg: built015.returnAngleDeg,
    cutPathMm: path({ ...built015.given, r: built015.crankRadiusMm }, ends015.right, (built015.cutAngleDeg / DEG)),
    returnPathMm: path({ ...built015.given, r: built015.crankRadiusMm }, ends015.left, (built015.returnAngleDeg / DEG)),
  };
  // P017: the two times at one speed are given; the same shaper (found by bisection) is then run at another speed.
  const p017 = { rpmBefore: 24, cutTimeBeforeS: 1.6, returnTimeBeforeS: 0.9, rpmAfter: 60 };
  const slow = design({ d: experiment.d, L: experiment.L, rod: experiment.rod, rpm: p017.rpmBefore, Q: p017.cutTimeBeforeS / p017.returnTimeBeforeS });
  const fast = forward({ d: experiment.d, L: experiment.L, rod: experiment.rod, rpm: p017.rpmAfter, r: slow.crankRadiusMm });
  const P017 = {
    given: p017, cutTimeBeforeS: slow.cutTimeS, returnTimeBeforeS: slow.returnTimeS, ratioBefore: slow.ratio,
    cutTimeAfterS: fast.cutTimeS, returnTimeAfterS: fast.returnTimeS, ratioAfter: fast.ratio,
  };
  // P019: two shapers with the same r / d and the same lever length.
  const shaperA = { d: 180, r: 60, L: 150, rod: 300, rpm: 40 }, shaperB = { d: 270, r: 90, L: 150, rod: 300, rpm: 40 };
  const A = forward(shaperA), B = forward(shaperB);
  const P019 = { given: { A: shaperA, B: shaperB }, ratioA: A.ratio, ratioB: B.ratio, strokeAMm: A.strokeMm, strokeBMm: B.strokeMm, alphaADeg: A.alphaDeg, alphaBDeg: B.alphaDeg };
  // The stroke with the rail (still at right angles to the line OC) at other heights: the lesson says the height does not change the stroke.
  const railHeights = [100, 180, 260].map((rail) => { const q = forward({ ...experiment, rail }); return { railMm: rail, strokeMm: q.strokeMm, cutAngleDeg: q.cutAngleDeg }; });
  // The condition on the rod: with the rail at 260 mm a 150 mm rod keeps the ram moving one way between its ends, a 110 mm rod does not.
  const shortRod = [150, 110].map((rod) => ({ railMm: 260, rodMm: rod, ...sweep({ ...experiment, rail: 260, rod }) }));
  return {
    note: 'Generated by content-reference.mjs (independent of model.ts). Do not edit by hand.',
    cases: { 'M05-P011': P011, 'M05-P012': P012, 'M05-P013': P013, 'M05-P014': P014, 'M05-P015': P015, 'M05-P016': P016, 'M05-P017': P017, 'M05-P018': P018, 'M05-P019': P019, 'M05-P020': P020 },
    checks: { experimentStrokeAtRailHeights: railHeights, experimentWithHighRail: shortRod },
  };
}

/** Same structure, booleans and keys equal, numbers equal to 1e-11 relative (the last bits of sin and cos may differ between machines). */
function same(a, b, path = '') {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Math.abs(a - b) > 1e-11 * Math.max(1, Math.abs(a), Math.abs(b))) throw new Error(`${path}: ${a} / ${b}`);
    return;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    if (a !== b) throw new Error(`${path}: ${String(a)} / ${String(b)}`);
    return;
  }
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  if (ka.join() !== kb.join()) throw new Error(`${path}: keys ${ka.join()} / ${kb.join()}`);
  for (const k of ka) same(a[k], b[k], path + '/' + k);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const built = buildReference();
  if (process.argv.includes('--check')) {
    const stored = JSON.parse(readFileSync(new URL('./content-reference.json', import.meta.url), 'utf8'));
    same(built, stored);
    console.log(`M05 content reference: ${Object.keys(built.cases).length} cases match content-reference.json`);
  } else {
    console.log(JSON.stringify(built, null, 1));
  }
}
