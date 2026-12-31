// Test-only reference for the M03 written sections (Solved problems, Assessment, the worked numbers inside Concepts).
// Independent of the production model: it imports nothing from the topic. It uses sorting and addition for the two length tests,
// positions round the loop for the fixed-link cases, and the cosine rule in plain triangles for distances and angles.
// Because "shortest + longest" is the same textbook rule the model encodes, the turning verdicts are also checked a second way that uses no
// length rule at all: each link is swept through a whole turn and the loop is tested for closure at every step (completesTurn below).
// The model (model.ts) reaches the same quantities by a different route: closing and turning margins on an integer lattice,
// a half-angle formula for reachable arcs, and a circle intersection with stable factors for the pose.
// Node: node topics/M03-four-bar/tests/content-reference.mjs --check   (prints the reference answers and checks the hand values below)
const DEG = Math.PI / 180;
const acosd = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / DEG;

/** Closing and turning tests on four lengths in mm, by sorting and adding. */
export function lengthTests(mm) {
  const [s, p, q, l] = [...mm].sort((a, b) => a - b);
  const shorterThree = s + p + q, shortLong = s + l, middleTwo = p + q;
  return { longest: l, shorterThree, closes: shorterThree > l, flat: shorterThree === l, shortLong, middleTwo, turns: shorterThree > l && shortLong < middleTwo, borderline: shorterThree > l && shortLong === middleTwo };
}

/** What a loop becomes with the link at position `ground` (1 to 4) fixed: 0 double-crank, 1 crank-rocker, 2 double-rocker, 3 no link turns fully
 * (a case the lesson does not name). Read from where the fixed link sits relative to the shortest link in the loop. */
export function kindWithFixed(mm, ground) {
  const t = lengthTests(mm);
  if (!t.closes || t.borderline) throw new Error('not a case of the lesson');
  if (!t.turns) return 3;
  const shortestAt = mm.indexOf(Math.min(...mm)), steps = (ground - 1 - shortestAt + 4) % 4;
  return steps === 0 ? 0 : steps === 2 ? 2 : 1;
}

/** Kinematics with no length rule: can a link pinned to the fixed link complete a full turn? Sweep it round the whole circle. At each angle the loop
 * closes only if the gap from its moving pin to the far fixed pin can be bridged by the other two links: no longer than their sum, no shorter than
 * their difference. The steps include 0 and 180 degrees exactly, where that gap is smallest and largest, so the verdict is exact, not sampled. */
export function completesTurn(fixed, swept, bridgeA, bridgeB, steps = 3600) {
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * 2 * Math.PI, gap = Math.hypot(fixed - swept * Math.cos(t), swept * Math.sin(t));
    if (gap > bridgeA + bridgeB || gap < Math.abs(bridgeA - bridgeB)) return false;
  }
  return true;
}
/** How many of the two links pinned to the fixed link (position `ground`, 1 to 4, in loop order) complete a full turn, by the sweep. */
export function turningBySweep(mm, ground) {
  const g = ground - 1, fixed = mm[g], after = mm[(g + 1) % 4], opposite = mm[(g + 2) % 4], before = mm[(g + 3) % 4];
  return (completesTurn(fixed, after, opposite, before) ? 1 : 0) + (completesTurn(fixed, before, opposite, after) ? 1 : 0);
}
/** Whether any link can complete a full turn relative to a link it is pinned to: every link is fixed in turn and both its neighbours are swept. */
export const anyTurnBySweep = (mm) => [1, 2, 3, 4].some((g) => turningBySweep(mm, g) > 0);

/** Distance from pin A to pivot D and the angle at B between coupler and output, for fixed link OD, input OA, coupler AB, output DB (mm) and the input angle in degrees. */
export function poseAt({ OD, OA, AB, DB }, deg) {
  const AD = Math.sqrt(OD * OD + OA * OA - 2 * OD * OA * Math.cos(deg * DEG));
  if (AD > AB + DB || AD < Math.abs(AB - DB)) throw new Error('no pose');
  return { AD, mu: acosd((AB * AB + DB * DB - AD * AD) / (2 * AB * DB)) };
}

/** Swing of the output of a crank-rocker: the angle at D in triangle O, D, B when OB = AB + OA and when OB = AB - OA. Degrees. */
export function swingOf({ OD, OA, AB, DB }) {
  const far = AB + OA, near = Math.abs(AB - OA), at = (ob) => acosd((OD * OD + DB * DB - ob * ob) / (2 * OD * DB));
  return { far, near, angleFar: at(far), angleNear: at(near), swing: at(far) - at(near) };
}

/** Coordinates of A and B on the assembly with B to the left of the directed line A to D (the lesson's assembly), by bearing plus triangle angle. */
export function pointsAt({ OD, OA, AB, DB }, deg) {
  const A = [OA * Math.cos(deg * DEG), OA * Math.sin(deg * DEG)], { AD } = poseAt({ OD, OA, AB, DB }, deg);
  const bearing = Math.atan2(-A[1], OD - A[0]), inside = Math.acos(Math.max(-1, Math.min(1, (AB * AB + AD * AD - DB * DB) / (2 * AB * AD))));
  return { A, B: [A[0] + AB * Math.cos(bearing + inside), A[1] + AB * Math.sin(bearing + inside)] };
}

/** Length sets that must not appear in the written sections (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md D.7, rights item OI-14):
 * the two sets the chapter takes from the lecture notes, and every set used by the earlier demonstration, the reference fixtures
 * and the problem drafts in section 3 of the topic SSOT. Compared as sorted lists, so a reordering is caught too. */
export const earlierSets = [
  [30, 60, 70, 80], [40, 50, 60, 80], [40, 60, 60, 80], [40, 60, 70, 80], [60, 60, 70, 80], [50, 60, 70, 80],
  [55, 25, 60, 40], [100, 20, 30, 40], [90, 20, 30, 40], [50, 20, 40, 30], [70, 30, 50, 40], [50, 20, 50, 40], [60, 60, 40, 40], [50, 50, 40, 30], [50, 20, 50, 20],
  [20, 30, 40, 100], [30, 50, 70, 80], [40, 20, 60, 45], [60, 20, 50, 50], [80, 40, 50, 40], [60, 25, 65, 45], [45, 20, 55, 40], [45, 25, 55, 40], [60, 20, 55, 45],
  [85, 35, 55, 40], [90, 40, 60, 40], [65, 25, 55, 50], [75, 35, 55, 45], [55, 25, 70, 40], [55, 25, 75, 40], [30, 200, 30, 200], [30, 200, 40, 200], [30, 190, 30, 200],
];

/** Values worked by hand, with the working shown. They pin the reference itself, so it cannot drift with the lesson. */
export const handValues = [
  // OD 100, OA 40, 60 degrees: AD^2 = 10000 + 1600 - 8000 * 0.5 = 7600. cos(angle at B) = (8100 + 4900 - 7600) / 12600 = 3/7.
  ['W1 AD', () => poseAt({ OD: 100, OA: 40, AB: 90, DB: 70 }, 60).AD, Math.sqrt(7600)],
  ['W1 angle', () => poseAt({ OD: 100, OA: 40, AB: 90, DB: 70 }, 60).mu, Math.acos(3 / 7) / DEG],
  // OD 120, OA 50, 90 degrees: AD^2 = 14400 + 2500 = 16900, AD = 130 (a 5, 12, 13 triangle). cos(angle at B) = (10000 + 6400 - 16900) / 16000 = -1/32.
  ['P1 AD', () => poseAt({ OD: 120, OA: 50, AB: 100, DB: 80 }, 90).AD, 130],
  ['P1 angle', () => poseAt({ OD: 120, OA: 50, AB: 100, DB: 80 }, 90).mu, Math.acos(-1 / 32) / DEG],
  // OD 110, OA 45, 120 degrees: AD^2 = 12100 + 2025 + 4950 = 19075. cos(angle at B) = (9025 + 5625 - 19075) / 14250 = -59/190.
  ['Q2 AD', () => poseAt({ OD: 110, OA: 45, AB: 95, DB: 75 }, 120).AD, Math.sqrt(19075)],
  ['Q2 angle', () => poseAt({ OD: 110, OA: 45, AB: 95, DB: 75 }, 120).mu, Math.acos(-59 / 190) / DEG],
  // Swing, OD 100, DB 70, OB 130 then 50: cos = (10000 + 4900 - 16900) / 14000 = -1/7, then (14900 - 2500) / 14000 = 31/35.
  ['W4 swing', () => swingOf({ OD: 100, OA: 40, AB: 90, DB: 70 }).swing, (Math.acos(-1 / 7) - Math.acos(31 / 35)) / DEG],
  // OD 120, DB 80, OB 150 then 50: cos = (14400 + 6400 - 22500) / 19200 = -17/192, then (20800 - 2500) / 19200 = 61/64.
  ['P4 swing', () => swingOf({ OD: 120, OA: 50, AB: 100, DB: 80 }).swing, (Math.acos(-17 / 192) - Math.acos(61 / 64)) / DEG],
  // OD 90, DB 60, OB 115 then 55: cos = (8100 + 3600 - 13225) / 10800 = -61/432, then (11700 - 3025) / 10800 = 347/432.
  ['Q7 swing', () => swingOf({ OD: 90, OA: 30, AB: 85, DB: 60 }).swing, (Math.acos(-61 / 432) - Math.acos(347 / 432)) / DEG],
];
export function checkHandValues() {
  for (const [name, got, want] of handValues) if (Math.abs(got() - want) > 1e-9) throw new Error(`${name}: ${got()} / ${want}`);
  // The sweep, by hand for 40, 100, 80, 90 with the 40 mm link fixed and the 100 mm link swept: the gap runs from 100 - 40 = 60 to 100 + 40 = 140 mm,
  // inside the 10 to 170 mm that the 80 and 90 mm links can bridge, so it turns fully. With the 80 mm link fixed and the 100 mm link swept the gap
  // runs from 20 to 180 mm, past the 50 to 130 mm that the 90 and 40 mm links can bridge, so it does not.
  if (!completesTurn(40, 100, 80, 90) || completesTurn(80, 100, 90, 40)) throw new Error('sweep: hand cases');
  return handValues.length;
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tests/content-reference.mjs')) {
  const n = checkHandValues();
  const round = (v, d) => Number(v.toFixed(d));
  const table = {
    poses: [[{ OD: 100, OA: 40, AB: 90, DB: 70 }, 60], [{ OD: 120, OA: 50, AB: 100, DB: 80 }, 90], [{ OD: 110, OA: 45, AB: 95, DB: 75 }, 120]].map(([k, deg]) => { const p = poseAt(k, deg); return { ...k, deg, AD: round(p.AD, 4), angleAtB: round(p.mu, 4) }; }),
    swings: [{ OD: 100, OA: 40, AB: 90, DB: 70 }, { OD: 120, OA: 50, AB: 100, DB: 80 }, { OD: 90, OA: 30, AB: 85, DB: 60 }, { OD: 105, OA: 35, AB: 100, DB: 75 }].map((k) => { const s = swingOf(k); return { ...k, far: s.far, near: s.near, angleFar: round(s.angleFar, 4), angleNear: round(s.angleNear, 4), swing: round(s.swing, 4) }; }),
    lengthTests: [[35, 95, 75, 90], [50, 120, 65, 90], [25, 60, 45, 140], [55, 130, 85, 105], [65, 40, 100, 50]].map((mm) => ({ mm, ...lengthTests(mm) })),
    fixedLinks: [[40, 100, 80, 90], [70, 110, 45, 95], [60, 35, 80, 70], [65, 40, 100, 50]].map((mm) => ({ mm, kinds: [1, 2, 3, 4].map((g) => kindWithFixed(mm, g)), turningBySweep: [1, 2, 3, 4].map((g) => turningBySweep(mm, g)) })),
  };
  if (process.argv.includes('--check')) console.log(`Content reference check passed: ${n} hand values`);
  console.log(JSON.stringify(table, null, 1));
}
