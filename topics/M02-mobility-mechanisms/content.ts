// M02 written sections: Solved problems (four worked, four practice) and Assessment (eight questions). DRAFT wording [New], no faculty review.
// Every mechanism is a case of the counting model's own table (model.ts). Every answer the learner is marked against is computed here
// from that model, and so is every count a step or an explanation states (links, joints, links on a pin, the terms of the sum).
// What the model cannot know is written by hand and marked so: `motion` (which parts can really move) and the wording.
// tests/content.test.ts compares the answers, the per-pin counts and `motion` with tests/reference.mjs, which does not import the
// model; read the head of that file for how far each check is independent. The wording is new; the cases are the model table's,
// and some are also used by the review manuscript (topic SSOT 3A). No count or sentence is taken from the lecture-note problems.
import { caseById, countMobility } from './model';
import type { GeometryClass, MobilityCount } from './model';
import { choice, num } from '../../src/shared/learning/authoring';
import type { Field } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import { questionIds, practiceIds, sum, workedIds } from './lesson';
import { LAYOUTS, letterOf } from './sketches';

/** What can really move in the mechanism as it is drawn, for a small motion from the pose shown. Written by hand: the counting model
 *  only counts. The tests check it against a rank calculation that never uses the counting formula (tests/reference.mjs, route 3),
 *  once on the reference's own geometry and once on the drawing's. */
export interface Motion {
  /** Number of independent small motions. It equals the count for ordinary geometry and differs for the two special cases. */
  readonly freedoms: number;
  /** Body numbers of the case that can move at all. */
  readonly moving: readonly number[];
}
export interface MobilityProblem extends Problem {
  /** Case of the model table that is drawn and counted. */
  readonly caseId: string;
  /** Caption of the drawing. It names the parts and gives away no count. */
  readonly title: string;
  readonly lo: 'LO1' | 'LO2';
  /** What to look at when one named answer is wrong, by field id. It takes the place of the general help for that answer (FIELD_HELP). */
  readonly slips: Readonly<Record<string, string>>;
  /** The mistake behind each wrong option of a choice, by option key. It is shown when the learner picks that option. */
  readonly picked: Readonly<Record<string, string>>;
  /** Absent only where nothing is counted (the loose bar). */
  readonly motion?: Motion;
}

function counted(id: string): MobilityCount {
  const k = caseById(id), r = k && countMobility(k);
  if (!r || !r.ok) throw new Error(`M02 content: case ${id} must count`);
  return r;
}
const whole = (id: string, label: string, expected: number) => num(id, label, '', expected, 0, { integer: true });
const LINKS = (c: MobilityCount) => whole('links', 'Links, counting the frame', c.n);
const PLACES = (c: MobilityCount) => whole('places', 'Pins you can see in the drawing', c.physicalJoints);
const JOINTS = (c: MobilityCount) => whole('joints', 'Pin and slide joints to count (j₁)', c.j1);
const CONTACTS = (c: MobilityCount) => whole('contacts', 'Contact joints (j₂)', c.j2);
const MOBILITY = (c: MobilityCount) => whole('mobility', 'Mobility (M)', c.mobility);

// Each option of a choice has a short key that says what it claims ("inputs:1", "moves:disk"). The reference decides the key of the
// right option by its own calculation; the test matches the two. The sentence itself is not judged by the reference.
const KEYS = new WeakMap<Field, readonly string[]>();
const keyed = (f: Field, keys: readonly string[]): Field => { if (f.kind !== 'choice' || keys.length !== f.options.length || new Set(keys).size !== keys.length) throw new Error('M02 content: one key for each option'); KEYS.set(f, keys); return f; };
/** The keys of the options of a choice, in the order shown. */
export const optionKeys = (f: Field): readonly string[] => KEYS.get(f) ?? [];

const MEANING = {
  rigid: 'No input is needed. Nothing can move, so the assembly is rigid.',
  one: 'One input holds every part in place.',
  two: 'Two separate inputs are needed to hold every part in place.',
  three: 'Three separate inputs are needed to hold every part in place.'
} as const;
type Meaning = keyof typeof MEANING;
const INPUTS: Readonly<Record<Meaning, number>> = { rigid: 0, one: 1, two: 2, three: 3 };
const meaningOf = (m: number): Meaning | undefined => (m === 0 ? 'rigid' : m === 1 ? 'one' : m === 2 ? 'two' : m === 3 ? 'three' : undefined);
/** "What does the number mean?" The right option follows from the counted mobility; an option list without it is an authoring error. */
function MEANS(c: MobilityCount, offered: readonly Meaning[]) {
  const key = meaningOf(c.mobility), answer = key === undefined ? -1 : offered.indexOf(key);
  if (answer < 0) throw new Error(`M02 content: no option for mobility ${c.mobility}`);
  return keyed(choice('means', 'What the number means', offered.map((m) => MEANING[m]), answer), offered.map((m) => 'inputs:' + INPUTS[m]));
}
/** A choice whose right option is fixed by the geometry class the model records for the case. */
function byGeometry(c: MobilityCount, want: GeometryClass, id: string, label: string, right: readonly [string, string], wrong: readonly (readonly [string, string])[], position: number) {
  if (c.geometry !== want) throw new Error(`M02 content: expected ${want} geometry, got ${c.geometry}`);
  const options = [...wrong.slice(0, position), right, ...wrong.slice(position)];
  return keyed(choice(id, label, options.map((o) => o[1]), position), options.map((o) => o[0]));
}
/** "Which part can move?" The right option is the one whose key names exactly the parts that `motion` says can move. */
function FREE(caseId: string, motion: Motion, options: readonly (readonly [string, string])[]) {
  const names = LAYOUTS[caseId]!.names, key = 'moves:' + (motion.moving.map((b) => names[b]!.replace(/^the /, '')).join('+') || 'nothing');
  const answer = options.findIndex((o) => o[0] === key);
  if (answer < 0) throw new Error(`M02 content: no option says ${key}`);
  return keyed(choice('free', 'Which part can move?', options.map((o) => o[1]), answer), options.map((o) => o[0]));
}

// Counts that a sentence states are read from the case, never typed: the links on a pin, the pins and the slides of a case.
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const word = (n: number): string => WORDS[n] ?? String(n);
const listed = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));
const jointsOf = (id: string, type: 'R' | 'P' | 'H') => caseById(id)!.joints.filter((j) => j.type === type);
/** How many links the pin with this letter passes through. */
function onPin(id: string, letter: string): number {
  const j = jointsOf(id, 'R').find((x) => letterOf(x.id) === letter);
  if (!j) throw new Error(`M02 content: ${id} has no pin ${letter}`);
  return j.members.length;
}
/** The letters of the pins of a case, after checking that each of them joins exactly two links. */
function plainPins(id: string, letters: readonly string[]): string {
  for (const l of letters) if (onPin(id, l) !== 2) throw new Error(`M02 content: pin ${l} of ${id} is shared`);
  return listed(letters);
}

const STEPS = 'Step by step';
const NOT_JOINED = 'A part belongs to the mechanism only if joints connect it to the frame.';
const free = (c: MobilityCount) => `The ${c.n - 1 === 1 ? 'one moving link starts' : `${c.n - 1} moving links start`} with 3 × ${c.n - 1} = ${c.freeCoordinates} freedoms.`;
const taken = (c: MobilityCount) => `The joints take away 2 × ${c.j1}${c.j2 ? ` + ${c.j2}` : ''} = ${c.constraints}.`;
const M = (c: MobilityCount) => String(c.mobility).replace('-', '−');

// ---- Worked examples -------------------------------------------------------------------------------------------------------------
const w1 = counted('F04'), w2 = counted('F03'), w3 = counted('F13'), w4 = counted('F07');
const worked: readonly MobilityProblem[] = [
  { id: workedIds[0], kind: 'worked', lo: 'LO1', caseId: 'F04', title: 'A crank, a rod and a sliding block',
    prompt: 'A crank turns on a fixed pin. A rod joins the crank to a block, and the block slides along a fixed guide. Count the links and the joints.',
    given: ['Pins at A, B and C', 'The block slides on the guide at D'],
    fields: [LINKS(w1), JOINTS(w1)], slip: '', slips: {}, picked: {}, explanation: '',
    methods: [{ name: STEPS, steps: [
      'Find the frame first. The support at A and the guide do not move, so together they are one link.',
      `Now the moving parts: the crank, the rod and the block. With the frame that makes ${w1.n} links.`,
      `Pins ${plainPins('F04', ['A', 'B', 'C'])} each join two links. That is ${word(jointsOf('F04', 'R').length)} joints.`,
      'The block sliding on its guide is a joint too. It joins the block to the frame.',
      `Joints: ${jointsOf('F04', 'R').length} pins + ${jointsOf('F04', 'P').length} slide = ${w1.j1}.`
    ] }], motion: { freedoms: 1, moving: [1, 2, 3] } },
  { id: workedIds[1], kind: 'worked', lo: 'LO1', caseId: 'F03', title: 'Three bars that share a pin',
    prompt: 'Two bars are pinned to the frame at A and B and meet at pin C. A third bar hangs on the same pin C. Count the links and the joints.',
    given: ['Fixed pins at A and B', 'Pin C passes through all three bars'],
    fields: [LINKS(w2), PLACES(w2), JOINTS(w2)], slip: '', slips: {}, picked: {}, explanation: '',
    methods: [{ name: STEPS, steps: [
      `The frame and the three bars are ${w2.n} links.`,
      `You can see ${w2.physicalJoints} pins: A, B and C.`,
      `Pins ${plainPins('F03', ['A', 'B'])} each join the frame to one bar. That is one joint each.`,
      `Pin C passes through ${word(onPin('F03', 'C'))} bars. Take one bar as the base. Each of the other ${word(onPin('F03', 'C') - 1)} is pinned to it, so C counts as ${onPin('F03', 'C') - 1} joints.`,
      `Joints: ${jointsOf('F03', 'R').map((j) => j.members.length - 1).join(' + ')} = ${w2.j1}. That is ${word(w2.j1 - w2.physicalJoints)} more than the number of pins you can see.`
    ] }], motion: { freedoms: 1, moving: [3] } }, // the two pinned bars and the frame are a rigid triangle; only the third bar swings
  { id: workedIds[2], kind: 'worked', lo: 'LO2', caseId: 'F13', title: 'A cam and its follower',
    prompt: 'A cam turns on a fixed pin. It pushes a follower that slides in a fixed guide. The cam and the follower stay touching, and the contact can slide. Find the mobility.',
    given: ['Pin at A', 'The follower slides in the guide at B', 'Contact at C'],
    fields: [LINKS(w3), JOINTS(w3), CONTACTS(w3), MOBILITY(w3), MEANS(w3, ['rigid', 'one', 'two'])], slip: '', slips: {}, picked: {}, explanation: '',
    methods: [{ name: STEPS, steps: [
      `The frame, the cam and the follower are ${w3.n} links.`,
      `The pin at A and the slide at B are ${w3.j1} joints that take away two freedoms each.`,
      `The contact at C can slide, so it is ${w3.j2} contact joint. It takes away one freedom.`,
      free(w3),
      taken(w3),
      `M = ${sum(w3)}.`,
      'One input is enough. Turn the cam to any angle and the follower has one place to be.'
    ] }], motion: { freedoms: 1, moving: [1, 2] } },
  { id: workedIds[3], kind: 'worked', lo: 'LO2', caseId: 'F07', title: 'One block on two parallel guides',
    prompt: 'One block rides on two fixed guides that are exactly parallel. Find the mobility. Then decide whether the block can still slide.',
    given: ['Slides at A and B', 'The two guides are exactly parallel'],
    fields: [LINKS(w4), JOINTS(w4), CONTACTS(w4), MOBILITY(w4),
      byGeometry(w4, 'redundant-compatible', 'slides', 'Can the block still slide?', ['slides:yes', 'Yes. The second guide repeats the first, so it takes nothing more away.'], [['slides:no', 'No. A mobility below zero means the block is locked.']], 0)],
    slip: '', slips: {}, picked: {}, explanation: '',
    methods: [{ name: STEPS, steps: [
      `The frame and the block are ${w4.n} links. The two slides are ${w4.j1} joints, and there is no contact joint.`,
      free(w4),
      taken(w4),
      `M = ${sum(w4)}.`,
      'A part cannot have less than no motion. A number below zero means the joints take away more freedoms than the block has. On paper the block is held too many times.',
      'Look at the guides. The second guide holds the block in exactly the same way as the first. It repeats the first and takes nothing more away.',
      'So the block still slides along the guides. The count is a first check: it assumes that every joint takes away something new.'
    ] }], motion: { freedoms: 1, moving: [1] } }
];

// ---- Practice problems, each after the worked example with the same number -------------------------------------------------------
const p1 = counted('F21'), p2 = counted('F22'), p3 = counted('F16'), p4 = counted('F05');
const P3_MOTION: Motion = { freedoms: 1, moving: [2] }; // the disk only
const practice: readonly MobilityProblem[] = [
  { id: practiceIds[0], kind: 'practice', lo: 'LO1', caseId: 'F21', title: 'An arm with a sliding sleeve',
    prompt: 'An arm is pinned to the frame at A. A sleeve slides along the arm at B. A link is pinned to the sleeve at C, and an end bar is pinned to the link at D. Count the links and the joints.',
    fields: [LINKS(p1), JOINTS(p1)],
    hint: 'The sleeve is a link of its own. Its slide on the arm is a joint between two moving links.',
    slip: '', slips: { links: 'Count the frame, then each part that can move on its own.' }, picked: {},
    explanation: `The frame, the arm, the sleeve, the link and the end bar are ${p1.n} links. Pins ${plainPins('F21', ['A', 'C', 'D'])} and the slide B are ${p1.j1} joints.`,
    motion: { freedoms: 4, moving: [1, 2, 3, 4] } },
  { id: practiceIds[1], kind: 'practice', lo: 'LO1', caseId: 'F22', title: 'Three bars on a fixed pin',
    prompt: 'Three bars swing on one fixed pin A. An end bar is pinned to one of them at B. Count the links and the joints.',
    fields: [LINKS(p2), PLACES(p2), JOINTS(p2)],
    hint: 'Pin A is fixed, so the frame is one of the links on it. How many links does pin A pass through?',
    slip: '', slips: { joints: 'Count the links on pin A, with the frame as one of them.' }, picked: {},
    explanation: `The frame and ${word(p2.n - 1)} bars are ${p2.n} links. Pin A joins ${word(onPin('F22', 'A'))} links, the frame and ${word(onPin('F22', 'A') - 1)} bars, so it counts as ${onPin('F22', 'A') - 1} joints. Pin B adds ${onPin('F22', 'B') - 1}. That makes ${p2.j1} joints from ${p2.physicalJoints} pins.`,
    motion: { freedoms: 4, moving: [1, 2, 3, 4] } },
  { id: practiceIds[2], kind: 'practice', lo: 'LO2', caseId: 'F16', title: 'An arm with a disk on a track',
    prompt: 'An arm is pinned to the frame at A. A disk is pinned to the end of the arm at B and rests on a fixed flat track at C. The disk stays touching the track, and the contact can slide. Find the mobility. Then decide which part can move.',
    fields: [LINKS(p3), JOINTS(p3), CONTACTS(p3), MOBILITY(p3), MEANS(p3, ['two', 'rigid', 'one']),
      FREE('F16', P3_MOTION, [['moves:arm+disk', 'The arm swings, and the disk follows it.'], ['moves:disk', 'Only the disk. It spins on its pin, and the arm cannot swing.']])],
    hint: 'The disk touching the track is a contact joint. It takes away one freedom, not two.',
    slip: '', slips: {}, picked: {
      'inputs:2': 'You gave one input to each moving part. M counts the inputs, not the moving parts.',
      'inputs:0': 'You took one part that is held to mean that every part is held. A rigid assembly has a mobility of 0. Read your own M again.',
      'moves:arm+disk': 'You took the arm to swing because M is not 0. The track keeps the centre of the disk at one height. Ask what that does to the arm.' },
    // The one freedom is the spin of the disk, not a swing of the arm: with a flat track the centre B must stay at one height, and on
    // the arm it must stay on a circle about A, so B cannot move. The count is right (M = 1); it does not say which part moves.
    explanation: `The frame, the arm and the disk are ${p3.n} links. Pins A and B give j₁ = ${p3.j1}, and the contact at C gives j₂ = ${p3.j2}. M = ${sum(p3)}. The ${word(p3.mobility)} freedom is the disk spinning on its pin while it slips on the track. The arm cannot swing. The track keeps the centre of the disk at one height, and the arm keeps it at one distance from A. So the count is right, but it does not say which part moves.`,
    motion: P3_MOTION },
  { id: practiceIds[3], kind: 'practice', lo: 'LO2', caseId: 'F05', title: 'Two bars and the frame',
    prompt: 'Two bars are pinned to the frame at A and C, and pinned to each other at B. Find the mobility.',
    fields: [LINKS(p4), JOINTS(p4), CONTACTS(p4), MOBILITY(p4), MEANS(p4, ['one', 'two', 'rigid'])],
    hint: 'Every pin here passes through two links, so each pin is one joint. Then use M = 3(n − 1) − 2j₁ − j₂.',
    slip: '', slips: {}, picked: {
      'inputs:1': 'You gave this assembly one input, because most machines have one. Read your own M again: it is the number of inputs.',
      'inputs:2': 'You gave one input to each bar. M counts the inputs, not the bars.' },
    explanation: `The frame and the ${word(p4.n - 1)} bars are ${p4.n} links, with ${p4.j1} pins. M = ${sum(p4)}. Nothing can move: the ${word(p4.n - 1)} bars and the frame make a rigid triangle.`,
    motion: { freedoms: 0, moving: [] } }
];
export const solved: readonly MobilityProblem[] = [...worked, ...practice];

// ---- Assessment: eight questions on mechanisms the Experiment does not show ------------------------------------------------------
const q1 = counted('F08'), q2 = counted('F18'), q3 = counted('F09'), q5 = counted('F06'), q6 = counted('F19'), q7 = counted('F10'), q8 = counted('F14');
const Q3_PLAIN = ['A', 'C', 'D', 'E', 'F'];
plainPins('F09', Q3_PLAIN); // every pin of the plate linkage but B joins exactly two links
/** The pinned bar and the loose bar: the model refuses to count the whole drawing and reports the parts joined to the frame. */
const q4 = (() => {
  const r = countMobility(caseById('F12')!);
  if (r.ok || r.status !== 'DISCONNECTED_GRAPH' || !r.components) throw new Error('M02 content: F12 must be reported as not joined up');
  return { joined: r.components[0]!.length, groups: r.components.length };
})();
const question = (i: number, lo: 'LO1' | 'LO2', caseId: string, title: string, prompt: string, fields: readonly Field[], hint: string, slips: Readonly<Record<string, string>>, picked: Readonly<Record<string, string>>, explanation: string, motion?: Motion): MobilityProblem =>
  ({ id: questionIds[i]!, kind: 'item', lo, caseId, title, prompt, fields, hint, slip: '', slips, picked, explanation, ...(motion ? { motion } : {}) });
export const items: readonly MobilityProblem[] = [
  question(0, 'LO1', 'F08', 'Two bars in a row', 'A bar is pinned to the frame at A. A second bar is pinned to its free end at B. Count the links and the joints.',
    [LINKS(q1), JOINTS(q1)], 'Which link does not move? It still counts.', { links: 'Count the frame as one link.' }, {},
    `The frame and the ${word(q1.n - 1)} bars are ${q1.n} links. Pins ${plainPins('F08', ['A', 'B'])} are ${q1.j1} joints.`, { freedoms: 2, moving: [1, 2] }),
  question(1, 'LO1', 'F18', 'Two bars on a fixed pin', 'Two bars swing on one fixed pin A. An end bar is pinned to one of them at B. Count the links and the joints.',
    [LINKS(q2), PLACES(q2), JOINTS(q2)], 'Pin A is fixed, so the frame is one of the links on it.', { joints: 'Count how many links pin A passes through, with the frame as one of them.' }, {},
    `The frame and ${word(q2.n - 1)} bars are ${q2.n} links. Pin A joins ${word(onPin('F18', 'A'))} links, so it counts as ${onPin('F18', 'A') - 1} joints. Pin B adds ${onPin('F18', 'B') - 1}. That makes ${q2.j1} joints from ${q2.physicalJoints} pins.`, { freedoms: 3, moving: [1, 2, 3] }),
  question(2, 'LO1', 'F09', 'A linkage with a three-cornered plate', 'Bars and one three-cornered plate make this linkage. Count the links and the joints.',
    [LINKS(q3), PLACES(q3), JOINTS(q3)], 'The plate is one link, though it has three pins. Then look for a pin where more than two links meet.', { joints: 'Check each pin: how many links does it pass through?' }, {},
    `The frame, ${word(q3.n - 2)} bars and the plate are ${q3.n} links. Pin B joins ${word(onPin('F09', 'B'))} bars, so it counts as ${onPin('F09', 'B') - 1} joints. The other ${word(Q3_PLAIN.length)} pins count as 1 each. That makes ${q3.j1} joints from ${q3.physicalJoints} pins.`, { freedoms: 1, moving: [1, 2, 3, 4, 5] }),
  question(3, 'LO1', 'F12', 'A pinned bar and a loose bar', 'One bar is pinned to the frame at A. A second bar lies nearby and has no joint. How many links does the mechanism have, and what should you do with the second bar?',
    [whole('links', 'Links in the mechanism, counting the frame', q4.joined),
      keyed(choice('loose', 'The loose bar', ['Count it as a link, because it is in the drawing.', 'Leave it out of the count.', 'Count it as part of the frame, because nothing moves it.'], q4.groups > 1 ? 1 : 0), ['loose:count-it', 'loose:leave-out', 'loose:frame'])],
    'Follow the joints outward from the frame. Which parts can you reach?', { links: NOT_JOINED },
    { 'loose:count-it': `You counted a part because it is drawn. ${NOT_JOINED}`, 'loose:frame': 'You took a bar that lies still to be fixed. The frame is only the parts fixed together, and nothing fixes this bar.' },
    `Only the frame and the pinned bar are joined, so the mechanism has ${q4.joined} links. The loose bar has no joint, so it is left out.`),
  question(4, 'LO2', 'F06', 'A disk on a track', 'A disk rests on a fixed flat track at A. It stays touching the track, and the contact can slide. Find the mobility.',
    [LINKS(q5), JOINTS(q5), CONTACTS(q5), MOBILITY(q5), MEANS(q5, ['one', 'two', 'three'])], 'Ask of each joint: is it a pin, a slide, or a contact that can slide?', {},
    { 'inputs:1': 'You tied the spin of the disk to its travel, as if it could only roll. This contact can slide, so the spin and the travel are separate.', 'inputs:3': 'You gave the disk every freedom of a loose part. The contact with the track takes one away.' },
    `The frame and the disk are ${q5.n} links, with j₁ = ${q5.j1} and j₂ = ${q5.j2}. M = ${sum(q5)}. The disk can slide along the track and it can spin: ${word(q5.mobility)} separate inputs.`, { freedoms: 2, moving: [1] }),
  // The contact is a rounded nose on a flat face, so it is plainly a contact that can slide and turn (one freedom taken away), and not
  // a second slide. Two flat faces pressed together could fairly be read as a slide, which would make the question ambiguous.
  question(5, 'LO2', 'F19', 'Two blocks on a guide, one with a rounded nose', 'Two blocks slide on a fixed guide, at A and at B. The left block has a rounded nose. The nose stays touching the flat face of the right block at C, and the contact can slide. Find the mobility.',
    [LINKS(q6), JOINTS(q6), CONTACTS(q6), MOBILITY(q6), MEANS(q6, ['rigid', 'two', 'one'])], 'Sort the joints into two kinds before you count: those that take away two freedoms, and those that take away one.', {},
    { 'inputs:0': 'You took touching to mean locked. A contact stops only one motion, and your own M is not 0.', 'inputs:2': 'You gave one input to each block, as if they did not touch. The contact ties one block to the other.' },
    `The frame and the ${word(q6.n - 1)} blocks are ${q6.n} links. The slides at A and B give j₁ = ${q6.j1}. The rounded nose on the flat face is a contact, so j₂ = ${q6.j2}. M = ${sum(q6)}. Move one block and the other has one place to be.`, { freedoms: 1, moving: [1, 2] }),
  question(6, 'LO2', 'F10', 'Three bars on one fixed pin', 'One fixed pin A carries three bars. Nothing else joins them. Find the mobility.',
    [LINKS(q7), JOINTS(q7), CONTACTS(q7), MOBILITY(q7), MEANS(q7, ['one', 'three', 'rigid'])], 'The pin is fixed, so the frame is one of the links on it.', {},
    { 'inputs:1': 'You counted the pin you can see as one input. Ask whether turning one bar turns the others.', 'inputs:0': 'You took a fixed pin to hold the bars still. The pin holds one point of each bar, and the bar can still turn about it.' },
    `The frame and ${word(q7.n - 1)} bars are ${q7.n} links. One pin through ${word(onPin('F10', 'A'))} links counts as ${q7.j1} joints. M = ${sum(q7)}. Each bar swings on its own, so ${word(q7.mobility)} inputs are needed.`, { freedoms: 3, moving: [1, 2, 3] }),
  question(7, 'LO2', 'F14', 'Two bars in one straight line', 'Two bars are pinned to the frame at A and C, and to each other at B. All three pins lie on one straight line. Find the mobility, then decide whether you can trust the count.',
    [LINKS(q8), JOINTS(q8), CONTACTS(q8), MOBILITY(q8),
      byGeometry(q8, 'singular-locked', 'trust', 'Can you trust the count here?', ['trust:check-geometry', 'Not on its own. The lengths and angles must be checked too.'],
        [['trust:count-is-enough', 'Yes. The count proves whether anything can move.'], ['trust:one-bar', 'No. Two bars in one straight line are one link, so count again.']], 1)],
    'Count it like any two bars and a frame. Then think about what the count never looks at.', {},
    { 'trust:count-is-enough': 'You took the count as proof. It uses only the numbers of links and joints, and never looks at where the pins are.', 'trust:one-bar': 'You merged two bars because they line up. A pin joins them, so they can turn against each other and stay separate links.' },
    `The frame and the ${word(q8.n - 1)} bars are ${q8.n} links, with ${q8.j1} pins. M = ${sum(q8)}. The count of ${M(q8)} says that nothing can move. But at pin B both bars point along the same line, so neither stops B from starting to move sideways. With a little play in the pins, B shakes. So the shape must be checked as well.`, { freedoms: 1, moving: [1, 2] })
];

export const SOLVE_LEAD = 'Read each worked example a step at a time. Then try the practice problem beside it before you look at its solution.';
export const ASSESSMENT_LEAD = 'Eight new mechanisms, one at a time. Check an answer as often as you like. Nothing is saved or sent anywhere.';
/** What to check when a field is wrong and the problem has no slip of its own for it. It names the method, never the answer. */
export const FIELD_HELP: Readonly<Record<string, string>> = {
  links: 'Count the frame as one link. Parts fixed together are one link, and a pin is not a link.',
  places: 'Count each pin you can see once, wherever it is.',
  joints: 'A pin through two links is one joint. A pin through k links counts as k − 1. A slide is one joint.',
  contacts: 'A contact joint is a place where two parts only touch, as a cam touches its follower, and can slide and turn there. A block on its guide is a slide, not a contact.',
  mobility: 'Use M = 3(n − 1) − 2j₁ − j₂ with your own counts, and keep the sign.'
};
