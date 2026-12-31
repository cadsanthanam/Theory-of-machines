// M02 reference for the written sections. Test-only; plain Node, no dependency, and it does NOT import the production model.
//   node topics/M02-mobility-mechanisms/tests/reference.mjs --check    compare with content-reference.json (exit 1 on any difference)
//   node topics/M02-mobility-mechanisms/tests/reference.mjs --write    rewrite content-reference.json
//   node topics/M02-mobility-mechanisms/tests/reference.mjs --motion   read mechanisms as JSON on stdin, print what can move (rank route only)
//
// Each mechanism below is typed in again by hand: named parts, the joints between them, and where each joint sits (coordinates chosen
// here, not copied from the lesson's drawings). Nothing is read from model.ts, content.ts, lesson.ts or sketches.ts.
//
// WHAT IS CHECKED, AND HOW FAR IT IS INDEPENDENT
//   1. hand:   every count worked on paper and typed in as a literal, problem by problem.
//   2. ledger: the counting rule applied by this script to its own list of parts and joints. This is the SAME rule as the production
//              model (3(n-1) - 2 j1 - j2 is the rule being taught), written a second time. It catches a wrong entry in the case table,
//              a wrong incidence or a typing slip. It cannot catch an error in the rule itself.
//   3. rank:   a DIFFERENT method that never uses the counting formula. Each joint is written as linear equations on the small motions
//              of the parts it joins, at the typed coordinates; the rank of those equations is found by elimination, and
//              freedoms = 3 x (moving parts) - rank. The same elimination gives which parts can move at all.
//              For ordinary geometry route 3 must equal route 2. For the two special cases of the lesson (a repeated guide, three pins
//              in one line) it must differ, and that difference is the expected answer of the choice the problem asks.
//   Mobility, "what the number means" and the choices about real motion therefore rest on two different methods.
//   The numbers of links, pins and joints (n, j1, j2) rest on routes 1 and 2 only: two typings, one rule.
//   Wording is not checked here at all. For a choice the script decides a short key ("inputs:1", "moves:disk"); the test matches it
//   with the key the lesson gives to its right option. The sentence a learner reads is not judged by this script.
// Route 3 is a first-order (small motion) calculation. It says what can start to move at the pose given; it does not follow a motion.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const FRAME = 'frame';
// A joint: its letter in the lesson, its kind, where it sits, a direction in degrees where one is needed, and the parts it joins.
//   pin:   two or more parts on one pin.
//   slide: two parts; the direction is the line of sliding.
//   touch: two parts that stay in contact and can slide and turn there; the direction is the tangent at the contact.
const pin = (letter, at, ...parts) => ({ letter, kind: 'pin', at, deg: 0, parts });
const slide = (letter, at, deg, a, b) => ({ letter, kind: 'slide', at, deg, parts: [a, b] });
const touch = (letter, at, deg, a, b) => ({ letter, kind: 'touch', at, deg, parts: [a, b] });

function validate(parts, joints) {
  for (const j of joints) {
    if (j.parts.some((m) => !parts.includes(m))) throw new Error('unknown part in joint ' + j.letter);
    if (new Set(j.parts).size !== j.parts.length) throw new Error('repeated part in joint ' + j.letter);
    if (j.kind !== 'pin' && j.parts.length !== 2) throw new Error('a slide or a contact joins exactly two parts');
    if (!Array.isArray(j.at) || j.at.length !== 2 || !j.at.every(Number.isFinite) || !Number.isFinite(j.deg)) throw new Error('joint ' + j.letter + ' needs a place');
  }
}

/** Parts that can be reached from the frame by following joints (breadth first). */
function joined(parts, joints) {
  const seen = new Set([FRAME]), queue = [FRAME];
  while (queue.length) {
    const here = queue.shift();
    for (const j of joints) if (j.parts.includes(here)) for (const m of j.parts) if (!seen.has(m)) { seen.add(m); queue.push(m); }
  }
  return parts.filter((p) => seen.has(p));
}

/** Route 2, the ledger: the counting rule on this script's own list. */
function ledger(parts, joints) {
  const links = parts.length, pins = joints.filter((j) => j.kind === 'pin'), slides = joints.filter((j) => j.kind === 'slide'), touches = joints.filter((j) => j.kind === 'touch');
  // A pin through k parts: k - 1 two-part joints (a spanning star about any one of the parts).
  const joints1 = pins.reduce((s, j) => s + (j.parts.length - 1), 0) + slides.length, contacts = touches.length;
  // Three coordinates for each moving part; two equations for each part added to a pin, two for a slide, one for a contact.
  let equations = 0;
  for (const j of joints) equations += j.kind === 'touch' ? 1 : j.kind === 'slide' ? 2 : 2 * (j.parts.length - 1);
  return { links, reach: joined(parts, joints).length, pins: pins.length, slides: slides.length, joints: joints1, contacts, coordinates: 3 * (links - 1), equations, mobility: 3 * (links - 1) - equations };
}

/** Route 3, the rank: small-motion equations joint by joint, solved by elimination. No counting formula is used.
 *  Unknowns: for each moving part its small motion (u, v, w) = shift along x, shift along y, turn, measured about the origin.
 *  A point (x, y) of that part then moves by (u - w y, v + w x). The frame does not move. */
export function motion(parts, joints) {
  validate(parts, joints);
  const moving = parts.filter((p) => p !== FRAME), cols = 3 * moving.length, rows = [];
  // Coefficients of "the motion of point (x, y) of part p, taken along the unit direction (dx, dy)", with a sign.
  const along = (row, p, [x, y], [dx, dy], sign) => {
    const k = moving.indexOf(p);
    if (k < 0) return; // the frame
    row[3 * k] += sign * dx; row[3 * k + 1] += sign * dy; row[3 * k + 2] += sign * (-y * dx + x * dy);
  };
  const turn = (row, p, sign) => { const k = moving.indexOf(p); if (k >= 0) row[3 * k + 2] += sign; };
  const blank = () => new Array(cols).fill(0);
  for (const j of joints) {
    const r = (j.deg * Math.PI) / 180, t = [Math.cos(r), Math.sin(r)], n = [-Math.sin(r), Math.cos(r)];
    if (j.kind === 'pin') {
      // Every other part on the pin moves with the first one at the pin: two equations each.
      for (const other of j.parts.slice(1)) for (const d of [[1, 0], [0, 1]]) { const row = blank(); along(row, j.parts[0], j.at, d, 1); along(row, other, j.at, d, -1); rows.push(row); }
    } else if (j.kind === 'slide') {
      // The two parts turn together, and they do not move apart across the line of sliding.
      const same = blank(); turn(same, j.parts[0], 1); turn(same, j.parts[1], -1); rows.push(same);
      const across = blank(); along(across, j.parts[0], j.at, n, 1); along(across, j.parts[1], j.at, n, -1); rows.push(across);
    } else {
      // The two parts neither separate nor dig in at the contact: one equation along the normal.
      const across = blank(); along(across, j.parts[0], j.at, n, 1); along(across, j.parts[1], j.at, n, -1); rows.push(across);
    }
  }
  // Elimination to reduced row echelon form with partial pivoting.
  const EPS = 1e-9, pivots = [];
  let rank = 0;
  for (let c = 0; c < cols && rank < rows.length; c++) {
    let best = rank;
    for (let i = rank + 1; i < rows.length; i++) if (Math.abs(rows[i][c]) > Math.abs(rows[best][c])) best = i;
    if (Math.abs(rows[best][c]) < EPS) continue;
    [rows[rank], rows[best]] = [rows[best], rows[rank]];
    const lead = rows[rank][c];
    for (let k = 0; k < cols; k++) rows[rank][k] /= lead;
    for (let i = 0; i < rows.length; i++) if (i !== rank && Math.abs(rows[i][c]) > 0) { const f = rows[i][c]; for (let k = 0; k < cols; k++) rows[i][k] -= f * rows[rank][k]; }
    pivots.push(c); rank++;
  }
  // One independent motion for each column without a pivot. A part can move if any of them moves it.
  const free = Array.from({ length: cols }, (_, c) => c).filter((c) => !pivots.includes(c)), can = new Set();
  for (const f of free) {
    const x = new Array(cols).fill(0); x[f] = 1;
    pivots.forEach((c, i) => { x[c] = -rows[i][f]; });
    moving.forEach((p, k) => { if (Math.hypot(x[3 * k], x[3 * k + 1], x[3 * k + 2]) > 1e-7) can.add(p); });
  }
  return { freedoms: cols - rank, moving: moving.filter((p) => can.has(p)) };
}

// One entry per problem: the mechanism with its geometry, the paper count (hand), which answers the problem asks for, and for a
// problem whose real motion differs from the count the word "special".
const PROBLEMS = {
  'M02-P001': { parts: [FRAME, 'crank', 'rod', 'block'],
    joints: [pin('A', [0, 0], FRAME, 'crank'), pin('B', [1, 1.5], 'crank', 'rod'), pin('C', [4, 0.5], 'rod', 'block'), slide('D', [4, 0.5], 0, FRAME, 'block')],
    hand: { links: 4, joints: 4, contacts: 0, mobility: 1, freedoms: 1, moving: ['crank', 'rod', 'block'] }, ask: ['links', 'joints'] },
  // The two pinned bars and the frame are a rigid triangle; only the third bar can swing.
  'M02-P002': { parts: [FRAME, 'left bar', 'right bar', 'third bar'],
    joints: [pin('A', [0, 0], FRAME, 'left bar'), pin('B', [4, 0], FRAME, 'right bar'), pin('C', [2, 2], 'left bar', 'right bar', 'third bar')],
    hand: { links: 4, pins: 3, joints: 4, contacts: 0, mobility: 1, freedoms: 1, moving: ['third bar'] }, ask: ['links', 'places', 'joints'] },
  // A flat-faced follower that slides straight up on a round cam; the contact is to one side of the cam's pin, so turning the cam lifts it.
  'M02-P003': { parts: [FRAME, 'cam', 'follower'],
    joints: [pin('A', [0, 0], FRAME, 'cam'), slide('B', [0.4, 3], 90, FRAME, 'follower'), touch('C', [0.4, 1.2], 0, 'cam', 'follower')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1, freedoms: 1, moving: ['cam', 'follower'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  // Two exactly parallel guides hold the same two things (sideways position and angle): one repeats the other, so one sliding freedom is left.
  'M02-P004': { parts: [FRAME, 'block'],
    joints: [slide('A', [1, 1], 0, FRAME, 'block'), slide('B', [1, 0], 0, FRAME, 'block')], special: true,
    hand: { links: 2, joints: 2, contacts: 0, mobility: -1, freedoms: 1, moving: ['block'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'slides'] },
  'M02-P005': { parts: [FRAME, 'arm', 'sleeve', 'link', 'end bar'],
    joints: [pin('A', [0, 0], FRAME, 'arm'), slide('B', [2, 1], 26.565, 'arm', 'sleeve'), pin('C', [2.3, 0.4], 'sleeve', 'link'), pin('D', [4, 0.2], 'link', 'end bar')],
    hand: { links: 5, joints: 4, contacts: 0, mobility: 4, freedoms: 4, moving: ['arm', 'sleeve', 'link', 'end bar'] }, ask: ['links', 'joints'] },
  'M02-P006': { parts: [FRAME, 'first bar', 'second bar', 'third bar', 'end bar'],
    joints: [pin('A', [0, 0], FRAME, 'first bar', 'second bar', 'third bar'), pin('B', [2, 1.5], 'third bar', 'end bar')],
    hand: { links: 5, pins: 2, joints: 4, contacts: 0, mobility: 4, freedoms: 4, moving: ['first bar', 'second bar', 'third bar', 'end bar'] }, ask: ['links', 'places', 'joints'] },
  // The flat track keeps the centre of the disk at one height and the arm keeps it on a circle about A, so the arm cannot swing.
  // The one freedom is the disk turning on its own pin while it slips on the track.
  'M02-P007': { parts: [FRAME, 'arm', 'disk'],
    joints: [pin('A', [0, 2], FRAME, 'arm'), pin('B', [3, 1], 'arm', 'disk'), touch('C', [3, 0], 0, FRAME, 'disk')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1, freedoms: 1, moving: ['disk'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means', 'free'] },
  'M02-P008': { parts: [FRAME, 'left bar', 'right bar'],
    joints: [pin('A', [0, 0], FRAME, 'left bar'), pin('B', [2, 2.5], 'left bar', 'right bar'), pin('C', [4, 0], 'right bar', FRAME)],
    hand: { links: 3, joints: 3, contacts: 0, mobility: 0, freedoms: 0, moving: [] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P009': { parts: [FRAME, 'first bar', 'second bar'],
    joints: [pin('A', [0, 0], FRAME, 'first bar'), pin('B', [2, 1], 'first bar', 'second bar')],
    hand: { links: 3, joints: 2, contacts: 0, mobility: 2, freedoms: 2, moving: ['first bar', 'second bar'] }, ask: ['links', 'joints'] },
  'M02-P010': { parts: [FRAME, 'free bar', 'middle bar', 'end bar'],
    joints: [pin('A', [0, 0], FRAME, 'free bar', 'middle bar'), pin('B', [2, 1], 'middle bar', 'end bar')],
    hand: { links: 4, pins: 2, joints: 3, contacts: 0, mobility: 3, freedoms: 3, moving: ['free bar', 'middle bar', 'end bar'] }, ask: ['links', 'places', 'joints'] },
  'M02-P011': { parts: [FRAME, 'first bar', 'upper bar', 'lower bar', 'top bar', 'three-cornered plate'],
    joints: [pin('A', [0, 0], FRAME, 'first bar'), pin('B', [1, 2], 'first bar', 'upper bar', 'lower bar'), pin('C', [3, 4], 'upper bar', 'top bar'),
      pin('D', [3.5, 1.5], 'lower bar', 'three-cornered plate'), pin('E', [6, 3.5], 'top bar', 'three-cornered plate'), pin('F', [7, 0], 'three-cornered plate', FRAME)],
    hand: { links: 6, pins: 6, joints: 7, contacts: 0, mobility: 1, freedoms: 1, moving: ['first bar', 'upper bar', 'lower bar', 'top bar', 'three-cornered plate'] }, ask: ['links', 'places', 'joints'] },
  // The loose bar has no joint, so only the frame and the pinned bar are one mechanism: the answer is the number of parts reached from the frame.
  'M02-P012': { parts: [FRAME, 'pinned bar', 'loose bar'], joints: [pin('A', [0, 0], FRAME, 'pinned bar')], loose: true,
    hand: { reach: 2 }, ask: ['loose'] },
  'M02-P013': { parts: [FRAME, 'disk'], joints: [touch('A', [2, 0], 0, FRAME, 'disk')],
    hand: { links: 2, joints: 0, contacts: 1, mobility: 2, freedoms: 2, moving: ['disk'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  // The contact is between a rounded nose and a flat upright face: the tangent there is upright, so the blocks cannot move apart along the guide.
  'M02-P014': { parts: [FRAME, 'left block', 'right block'],
    joints: [slide('A', [1, 0.3], 0, FRAME, 'left block'), slide('B', [2.4, 0.3], 0, FRAME, 'right block'), touch('C', [1.7, 0.3], 90, 'left block', 'right block')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1, freedoms: 1, moving: ['left block', 'right block'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P015': { parts: [FRAME, 'first bar', 'second bar', 'third bar'], joints: [pin('A', [0, 0], FRAME, 'first bar', 'second bar', 'third bar')],
    hand: { links: 4, joints: 3, contacts: 0, mobility: 3, freedoms: 3, moving: ['first bar', 'second bar', 'third bar'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  // Same parts and joints as a triangle, but the pins are in one straight line: the count is 0, yet the middle pin can start to move sideways.
  'M02-P016': { parts: [FRAME, 'left bar', 'right bar'],
    joints: [pin('A', [0, 0], FRAME, 'left bar'), pin('B', [2, 0], 'left bar', 'right bar'), pin('C', [5, 0], 'right bar', FRAME)], special: true,
    hand: { links: 3, joints: 3, contacts: 0, mobility: 0, freedoms: 1, moving: ['left bar', 'right bar'] }, ask: ['links', 'joints', 'contacts', 'mobility', 'trust'] }
};
// Counts quoted in the reading text: the four-bar of Concepts, the excavator arm and the engine of the Overview and the Recap, the
// four-bar with a repeated bar (Concepts, special: it counts 0 and still moves) and the arm with one cylinder counted (Recap).
const QUOTED = {
  fourBar: { parts: [FRAME, 'crank', 'coupler', 'rocker'], joints: [pin('A', [0, 0], FRAME, 'crank'), pin('B', [1, 2], 'crank', 'coupler'), pin('C', [4, 3], 'coupler', 'rocker'), pin('D', [5, 0], 'rocker', FRAME)],
    hand: { links: 4, joints: 4, contacts: 0, mobility: 1, freedoms: 1, moving: ['crank', 'coupler', 'rocker'] } },
  arm: { parts: [FRAME, 'boom', 'stick', 'bucket'], joints: [pin('A', [0, 0], FRAME, 'boom'), pin('B', [2, 2], 'boom', 'stick'), pin('C', [4, 2.5], 'stick', 'bucket')],
    hand: { links: 4, joints: 3, contacts: 0, mobility: 3, freedoms: 3, moving: ['boom', 'stick', 'bucket'] } },
  engine: { parts: [FRAME, 'crank', 'rod', 'piston'], joints: [pin('A', [0, 0], FRAME, 'crank'), pin('B', [0.8, 1.2], 'crank', 'rod'), pin('C', [3.5, 0.3], 'rod', 'piston'), slide('D', [3.5, 0.3], 0, FRAME, 'piston')],
    hand: { links: 4, joints: 4, contacts: 0, mobility: 1, freedoms: 1, moving: ['crank', 'rod', 'piston'] } },
  repeatedBar: { special: true, parts: [FRAME, 'left bar', 'top bar', 'right bar', 'extra bar'], joints: [pin('A', [0, 0], FRAME, 'left bar'), pin('B', [1, 3], 'left bar', 'top bar'), pin('C', [7, 3], 'top bar', 'right bar'), pin('D', [6, 0], 'right bar', FRAME),
    pin('E', [3, 0], FRAME, 'extra bar'), pin('F', [4, 3], 'extra bar', 'top bar')],
    hand: { links: 5, joints: 6, contacts: 0, mobility: 0, freedoms: 1, moving: ['left bar', 'top bar', 'right bar', 'extra bar'] } },
  armWithCylinder: { parts: [FRAME, 'boom', 'stick', 'bucket', 'tube', 'cylinder rod'], joints: [pin('A', [0, 0], FRAME, 'boom'), pin('B', [2, 2], 'boom', 'stick'), pin('C', [4, 2.5], 'stick', 'bucket'),
    pin('D', [1, -1], FRAME, 'tube'), slide('E', [1, 0], 90, 'tube', 'cylinder rod'), pin('F', [1, 1], 'cylinder rod', 'boom')],
    hand: { links: 6, joints: 6, contacts: 0, mobility: 3, freedoms: 3, moving: ['boom', 'stick', 'bucket', 'tube', 'cylinder rod'] } }
};

/** All three routes for one mechanism; throws unless they agree in the way the header describes. */
function settle(id, m) {
  validate(m.parts, m.joints);
  const c = ledger(m.parts, m.joints), real = motion(m.parts, m.joints);
  for (const [key, value] of Object.entries(m.hand)) {
    const got = key === 'freedoms' ? real.freedoms : key === 'moving' ? real.moving : c[key];
    if (JSON.stringify(got) !== JSON.stringify(value)) throw new Error(`${id}: ${key} is ${JSON.stringify(got)} here, ${JSON.stringify(value)} by hand`);
  }
  if (!m.loose) {
    if (c.reach !== c.links) throw new Error(id + ': a part is not joined to the frame');
    // Ordinary geometry: the count and the rank must agree. Special geometry: they must not, and the problem says so.
    if ((real.freedoms !== c.mobility) !== Boolean(m.special)) throw new Error(`${id}: count ${c.mobility}, rank ${real.freedoms}, special ${Boolean(m.special)}`);
  }
  return { c, real };
}

/** The key of the right option of a choice, decided from the routes above and never from a sentence. */
function choiceKey(id, key, c, real) {
  if (key === 'means') { if (real.freedoms !== c.mobility) throw new Error(id + ': the number does not mean what it counts here'); return 'inputs:' + c.mobility; }
  if (key === 'slides') return real.moving.includes('block') ? 'slides:yes' : 'slides:no';       // can the block still slide?
  if (key === 'trust') return real.freedoms !== c.mobility ? 'trust:check-geometry' : 'trust:count-is-enough';
  if (key === 'loose') return c.reach < c.links ? 'loose:leave-out' : 'loose:count-it';
  if (key === 'free') return 'moves:' + (real.moving.join('+') || 'nothing');                     // which parts can move?
  throw new Error(id + ': no rule for the choice ' + key);
}

/** Numbers that a step, an explanation or a hint of the problem may state: each is a count of this mechanism or a constant of the rule. */
function numbersOf(m, c, real) {
  const pins = m.joints.filter((j) => j.kind === 'pin'), shared = pins.filter((j) => j.parts.length > 2);
  const all = [1, 2, 3, c.links, c.links - 1, c.reach, c.coordinates, c.pins, c.slides, c.joints, 2 * c.joints, c.contacts, c.equations, Math.abs(c.mobility), real.freedoms,
    m.joints.length, pins.length - shared.length, shared.length, ...pins.flatMap((j) => [j.parts.length, j.parts.length - 1]),
    m.parts.filter((p) => / bar$/.test(p)).length]; // the last one: how many of the parts are bars
  return [...new Set(all)].filter((n) => n >= 0).sort((a, b) => a - b);
}

export function reference() {
  const problems = {}, facts = {};
  for (const [id, p] of Object.entries(PROBLEMS)) {
    const { c, real } = settle(id, p), answers = {};
    if (p.loose) answers.links = String(c.reach); // only the joined part is a mechanism; its link count is what is asked
    for (const key of p.ask) answers[key] = ['links', 'joints', 'contacts', 'mobility'].includes(key) ? String(c[key]) : key === 'places' ? String(c.pins) : choiceKey(id, key, c, real);
    problems[id] = answers;
    facts[id] = {
      places: p.joints.map((j) => ({ letter: j.letter, kind: j.kind, links: j.parts.length })),
      ...(p.loose ? {} : { count: { links: c.links, joints: c.joints, contacts: c.contacts, mobility: c.mobility }, motion: real }),
      numbers: numbersOf(p, c, real)
    };
  }
  const quoted = {};
  for (const [id, q] of Object.entries(QUOTED)) { const { c } = settle(id, q); quoted[id] = { links: c.links, joints: c.joints, contacts: c.contacts, mobility: c.mobility }; }
  return { note: 'Written by reference.mjs. Do not edit by hand.', problems, facts, quoted };
}

const file = fileURLToPath(new URL('./content-reference.json', import.meta.url));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--motion')) {
    // Rank route only, for mechanisms given by the caller (the tests send the lesson's drawings): [{ id, parts, joints }].
    const asked = JSON.parse(readFileSync(0, 'utf8'));
    process.stdout.write(JSON.stringify(Object.fromEntries(asked.map((m) => [m.id, motion(m.parts, m.joints)]))) + '\n');
  } else {
    const text = JSON.stringify(reference(), null, 2) + '\n';
    if (process.argv.includes('--write')) { writeFileSync(file, text); console.log('M02 content reference written.'); }
    else if (process.argv.includes('--check')) {
      if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('M02 content-reference.json is out of date: run reference.mjs --write and review the difference.'); process.exit(1); }
      console.log('M02 content reference: 16 problems and 5 quoted counts agree by hand and by the ledger; mobility also agrees with the rank route, except where a mechanism is marked special.');
    } else process.stdout.write(text);
  }
}
