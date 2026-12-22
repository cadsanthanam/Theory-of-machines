// M02 independent reference for the written sections. Test-only; plain Node, no dependency, and it does NOT import the production model.
//   node topics/M02-mobility-mechanisms/tests/reference.mjs --check    compare with content-reference.json (exit 1 on any difference)
//   node topics/M02-mobility-mechanisms/tests/reference.mjs --write    rewrite content-reference.json
//
// Each mechanism below is typed in again by hand, in words (named parts and the joints between them), from the lesson's own sentences.
// Nothing is read from model.ts, content.ts or lesson.ts. Three independent routes must agree before a number is written out:
//   1. hand:   the count worked on paper and typed in as a literal;
//   2. loops:  M = (sum of joint freedoms) - 3 x (number of independent loops), loops = joints - links + 1. This is a different
//              formula from the one the production model uses (3(n-1) - 2 j1 - j2);
//   3. ledger: coordinates of the moving parts minus the scalar equations written joint by joint.
// The reference knows nothing about the wording rules of the lesson except the sentence it expects to be marked right for each choice.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const FRAME = 'frame';
// kind: 'pin' (two or more parts on one pin), 'slide' (two parts), 'touch' (two parts that stay in contact and can slide).
const pin = (...parts) => ['pin', ...parts], slide = (a, b) => ['slide', a, b], touch = (a, b) => ['touch', a, b];

/** Parts that can be reached from the frame by following joints (breadth first). */
function joined(parts, joints) {
  const seen = new Set([FRAME]), queue = [FRAME];
  while (queue.length) {
    const here = queue.shift();
    for (const [, ...members] of joints) if (members.includes(here)) for (const m of members) if (!seen.has(m)) { seen.add(m); queue.push(m); }
  }
  return parts.filter((p) => seen.has(p));
}

function count(parts, joints) {
  for (const [kind, ...members] of joints) {
    if (members.some((m) => !parts.includes(m))) throw new Error('unknown part in ' + JSON.stringify([kind, ...members]));
    if (new Set(members).size !== members.length) throw new Error('repeated part in a joint');
    if (kind !== 'pin' && members.length !== 2) throw new Error('a slide or a contact joins exactly two parts');
  }
  const links = parts.length, reach = joined(parts, joints).length;
  const pins = joints.filter(([k]) => k === 'pin'), slides = joints.filter(([k]) => k === 'slide'), touches = joints.filter(([k]) => k === 'touch');
  // A pin through k parts: k - 1 two-part joints (a spanning star about any one of the parts).
  const joints1 = pins.reduce((s, [, ...m]) => s + (m.length - 1), 0) + slides.length, contacts = touches.length;
  // Route 2, loop rule. Freedoms: 1 for each two-part pin or slide, 2 for a contact that can slide and turn.
  const loops = joints1 + contacts - links + 1, byLoops = joints1 + 2 * contacts - 3 * loops;
  // Route 3, ledger. Three coordinates for each moving part; two equations for each part added to a pin, two for a slide, one for a contact.
  let equations = 0;
  for (const [kind, ...m] of joints) equations += kind === 'touch' ? 1 : kind === 'slide' ? 2 : 2 * (m.length - 1);
  const byLedger = 3 * (links - 1) - equations;
  if (byLoops !== byLedger) throw new Error(`loop rule ${byLoops} and ledger ${byLedger} disagree`);
  return { links, reach, places: joints.length, pins: pins.length, joints: joints1, contacts, mobility: byLoops };
}

const MEANS = {
  0: 'No input is needed. Nothing can move, so the assembly is rigid.',
  1: 'One input holds every part in place.',
  2: 'Two separate inputs are needed to hold every part in place.',
  3: 'Three separate inputs are needed to hold every part in place.'
};

// One entry per problem: the mechanism, the paper count (hand), which answers the problem asks for, and the sentence expected for a choice.
const PROBLEMS = {
  'M02-P001': { parts: [FRAME, 'crank', 'rod', 'block'], joints: [pin(FRAME, 'crank'), pin('crank', 'rod'), pin('rod', 'block'), slide(FRAME, 'block')],
    hand: { links: 4, joints: 4 }, ask: ['links', 'joints'] },
  'M02-P002': { parts: [FRAME, 'left bar', 'right bar', 'third bar'], joints: [pin(FRAME, 'left bar'), pin(FRAME, 'right bar'), pin('left bar', 'right bar', 'third bar')],
    hand: { links: 4, places: 3, joints: 4 }, ask: ['links', 'places', 'joints'] },
  'M02-P003': { parts: [FRAME, 'cam', 'follower'], joints: [pin(FRAME, 'cam'), slide(FRAME, 'follower'), touch('cam', 'follower')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P004': { parts: [FRAME, 'block'], joints: [slide(FRAME, 'block'), slide(FRAME, 'block')],
    hand: { links: 2, joints: 2, contacts: 0, mobility: -1 }, ask: ['links', 'joints', 'contacts', 'mobility'],
    // Two exactly parallel guides hold the same two coordinates (sideways position and angle): one guide repeats the other, so one sliding freedom is left.
    choices: { slides: 'Yes. The second guide repeats the first, so it takes nothing more away.' } },
  'M02-P005': { parts: [FRAME, 'arm', 'sleeve', 'link', 'end bar'], joints: [pin(FRAME, 'arm'), slide('arm', 'sleeve'), pin('sleeve', 'link'), pin('link', 'end bar')],
    hand: { links: 5, joints: 4 }, ask: ['links', 'joints'] },
  'M02-P006': { parts: [FRAME, 'first bar', 'second bar', 'third bar', 'end bar'], joints: [pin(FRAME, 'first bar', 'second bar', 'third bar'), pin('third bar', 'end bar')],
    hand: { links: 5, places: 2, joints: 4 }, ask: ['links', 'places', 'joints'] },
  'M02-P007': { parts: [FRAME, 'arm', 'disk'], joints: [pin(FRAME, 'arm'), pin('arm', 'disk'), touch(FRAME, 'disk')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P008': { parts: [FRAME, 'left bar', 'right bar'], joints: [pin(FRAME, 'left bar'), pin('left bar', 'right bar'), pin('right bar', FRAME)],
    hand: { links: 3, joints: 3, contacts: 0, mobility: 0 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P009': { parts: [FRAME, 'first bar', 'second bar'], joints: [pin(FRAME, 'first bar'), pin('first bar', 'second bar')],
    hand: { links: 3, joints: 2 }, ask: ['links', 'joints'] },
  'M02-P010': { parts: [FRAME, 'free bar', 'middle bar', 'end bar'], joints: [pin(FRAME, 'free bar', 'middle bar'), pin('middle bar', 'end bar')],
    hand: { links: 4, places: 2, joints: 3 }, ask: ['links', 'places', 'joints'] },
  'M02-P011': { parts: [FRAME, 'first bar', 'upper bar', 'lower bar', 'top bar', 'plate'],
    joints: [pin(FRAME, 'first bar'), pin('first bar', 'upper bar', 'lower bar'), pin('upper bar', 'top bar'), pin('lower bar', 'plate'), pin('top bar', 'plate'), pin('plate', FRAME)],
    hand: { links: 6, places: 6, joints: 7 }, ask: ['links', 'places', 'joints'] },
  // The loose bar has no joint, so only the frame and the pinned bar are one mechanism: the answer is the number of parts reached from the frame.
  'M02-P012': { parts: [FRAME, 'pinned bar', 'loose bar'], joints: [pin(FRAME, 'pinned bar')], loose: true,
    hand: { reach: 2 }, ask: [], choices: { loose: 'Leave it out. It has no joint, so it is not part of the mechanism.' } },
  'M02-P013': { parts: [FRAME, 'disk'], joints: [touch(FRAME, 'disk')],
    hand: { links: 2, joints: 0, contacts: 1, mobility: 2 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P014': { parts: [FRAME, 'left block', 'right block'], joints: [slide(FRAME, 'left block'), slide(FRAME, 'right block'), touch('left block', 'right block')],
    hand: { links: 3, joints: 2, contacts: 1, mobility: 1 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  'M02-P015': { parts: [FRAME, 'first bar', 'second bar', 'third bar'], joints: [pin(FRAME, 'first bar', 'second bar', 'third bar')],
    hand: { links: 4, joints: 3, contacts: 0, mobility: 3 }, ask: ['links', 'joints', 'contacts', 'mobility', 'means'] },
  // Same parts and joints as a triangle; the pins are in one straight line, which the count cannot see.
  'M02-P016': { parts: [FRAME, 'left bar', 'right bar'], joints: [pin(FRAME, 'left bar'), pin('left bar', 'right bar'), pin('right bar', FRAME)],
    hand: { links: 3, joints: 3, contacts: 0, mobility: 0 }, ask: ['links', 'joints', 'contacts', 'mobility'],
    choices: { trust: 'The count assumes ordinary shapes. Bars in one straight line are a special shape, so the real geometry must be checked as well.' } }
};
// Counts quoted in the reading text: the four-bar of Concepts, the excavator arm and the engine of the Overview and the Recap.
const QUOTED = {
  fourBar: { parts: [FRAME, 'crank', 'coupler', 'rocker'], joints: [pin(FRAME, 'crank'), pin('crank', 'coupler'), pin('coupler', 'rocker'), pin('rocker', FRAME)], hand: { links: 4, joints: 4, contacts: 0, mobility: 1 } },
  arm: { parts: [FRAME, 'boom', 'stick', 'bucket'], joints: [pin(FRAME, 'boom'), pin('boom', 'stick'), pin('stick', 'bucket')], hand: { links: 4, joints: 3, contacts: 0, mobility: 3 } },
  engine: { parts: [FRAME, 'crank', 'rod', 'piston'], joints: [pin(FRAME, 'crank'), pin('crank', 'rod'), pin('rod', 'piston'), slide(FRAME, 'piston')], hand: { links: 4, joints: 4, contacts: 0, mobility: 1 } }
};

export function reference() {
  const agree = (id, c, hand) => { for (const [key, value] of Object.entries(hand)) if (c[key] !== value) throw new Error(`${id}: ${key} counted ${c[key]}, by hand ${value}`); };
  const problems = {};
  for (const [id, p] of Object.entries(PROBLEMS)) {
    const c = count(p.parts, p.joints);
    agree(id, c, p.hand);
    const answers = {};
    if (p.loose) answers.links = String(c.reach); // only the joined part is a mechanism; its link count is what is asked
    else if (c.reach !== c.links) throw new Error(id + ': a part is not joined to the frame');
    for (const key of p.ask) answers[key] = key === 'means' ? MEANS[c.mobility] : String(c[key === 'places' ? 'pins' : key]);
    Object.assign(answers, p.choices ?? {});
    problems[id] = answers;
  }
  const quoted = {};
  for (const [id, q] of Object.entries(QUOTED)) { const c = count(q.parts, q.joints); agree(id, c, q.hand); quoted[id] = { links: c.links, joints: c.joints, contacts: c.contacts, mobility: c.mobility }; }
  return { note: 'Written by reference.mjs. Do not edit by hand.', problems, quoted };
}

const file = fileURLToPath(new URL('./content-reference.json', import.meta.url));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = JSON.stringify(reference(), null, 2) + '\n';
  if (process.argv.includes('--write')) { writeFileSync(file, text); console.log('M02 content reference written.'); }
  else if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== text) { console.error('M02 content-reference.json is out of date: run reference.mjs --write and review the difference.'); process.exit(1); }
    console.log('M02 content reference: 16 problems and 3 quoted counts agree by hand, by the loop rule and by the ledger.');
  } else process.stdout.write(text);
}
