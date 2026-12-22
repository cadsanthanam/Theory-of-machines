// M02 reading content: Overview, Concepts and Recap. DRAFT wording [New], not faculty-reviewed; nothing here is copied from a source.
// The counts quoted in the reading text (`examples` below) are read from the counting model (model.ts) and
// compared in tests/content.test.ts with tests/reference.mjs; the head of that file says how far the comparison is independent.
// Other numbers in the reading text are part of the explanation and are not machine-checked. The count is called "the mobility count", and its
// engineering name follows once in Concepts and once in the glossary: a working decision of 22 December 2026, provisional until faculty
// ratify the name and spelling (topic SSOT 3A, proposal P-1; card C1-01).
import { caseById, countMobility } from './model';
import type { MobilityCase, MobilityCount } from './model';

function counted(k: MobilityCase | undefined): MobilityCount {
  const r = k && countMobility(k);
  if (!r || !r.ok) throw new Error(`M02 lesson: case ${k?.id} must count`);
  return r;
}
/** "3 × 3 − 2 × 4 = 9 − 8 = 1", with the contact term only where there is a contact. */
export const sum = (c: MobilityCount): string =>
  `3 × ${c.n - 1} − 2 × ${c.j1}${c.j2 ? ` − ${c.j2}` : ''} = ${c.freeCoordinates} − ${c.constraints} = ${c.mobility}`.replace(/= -/g, '= −');

// Two cases quoted in words only, so they are not in the model's reviewed table.
/** A four-bar with equal opposite bars and a third bar (body 4), equal and parallel to the two that swing. It counts 0 and still moves. */
const REPEATED_BAR: MobilityCase = { id: 'parallel bars', name: 'Four-bar with a repeated bar', n: 5, geometry: 'redundant-compatible', joints: [
  { id: 'A', type: 'R', members: [0, 1] }, { id: 'B', type: 'R', members: [1, 2] }, { id: 'C', type: 'R', members: [2, 3] }, { id: 'D', type: 'R', members: [3, 0] },
  { id: 'E', type: 'R', members: [0, 4] }, { id: 'F', type: 'R', members: [4, 2] }] };
/** The excavator arm with its boom cylinder counted: the tube is body 4 and its rod is body 5. */
const ARM_WITH_CYLINDER: MobilityCase = { id: 'arm and cylinder', name: 'Arm with one cylinder', n: 6, joints: [...caseById('F17')!.joints,
  { id: 'D', type: 'R', members: [0, 4] }, { id: 'E', type: 'P', members: [4, 5] }, { id: 'F', type: 'R', members: [5, 1] }] };
const fourBar = counted(caseById('F01')), arm = counted(caseById('F17')), engine = counted(caseById('F04')), repeatedBar = counted(REPEATED_BAR), armWithCylinder = counted(ARM_WITH_CYLINDER);
/** The counts the reading text quotes, kept as numbers so that a test can compare them with the reference. */
export const examples = { fourBar, arm, engine, repeatedBar, armWithCylinder } as const;
const more = { links: armWithCylinder.n - arm.n, joints: armWithCylinder.j1 - arm.j1 };

export const overview = {
  heading: 'How many inputs does a machine need?',
  paragraphs: [
    'An excavator arm has three hydraulic cylinders. One lifts the boom, one swings the stick and one curls the bucket. A car engine is different. Turn the crankshaft, and the rod and the piston can only follow.',
    'Why does one machine need three inputs and the other only one? An input is one motion that you control. The answer is a number called mobility. It is the number of separate inputs you must control before every part is held in place. Another name for it is the number of degrees of freedom.',
    'You can find this number before any part is made. Count the links, count the joints, and subtract. This topic shows how to do that, and when the count can mislead you.'
  ],
  tryFirst: 'Look at the arm in the drawing. Its three bars are pinned end to end. If you hold the boom still, can the stick still move? Keep your answer until the Recap.',
  figure: { caseId: 'F17', title: 'An excavator arm seen from the side, drawn as three bars' },
  before: 'You need two ideas from the topic before this one. A link is one rigid part, or several parts fixed together. A pin lets two links turn against each other, and a slide lets them slide. Pins and slides are joints: a joint is a connection between two links.',
  scope: 'This topic uses ideal rigid links that move in one flat plane. It finds no forces and no speeds.'
} as const;

export interface Concept {
  readonly title: string;
  /** One sentence shown first. */
  readonly gist: string;
  readonly body: readonly string[];
  readonly figure?: { readonly caseId: string; readonly title: string };
  readonly list?: readonly string[];
}
export const concepts: readonly Concept[] = [
  { title: 'A loose part has three freedoms',
    gist: 'A flat part lying loose on a table can move in three separate ways.',
    body: [
      'Lay a ruler on a table. You can push it left or right. You can push it away from you or towards you. You can turn it. Those are three separate motions, called freedoms. There is no fourth one while the ruler stays flat on the table.',
      'A mechanism drawn on paper works the same way. Each moving link starts with three freedoms. The frame is the link that is fixed, so it has none.',
      'Write n for the number of links, counting the frame. Then the moving links start with 3 × (n − 1) freedoms.'
    ] },
  { title: 'Find the links first',
    gist: 'Parts fixed together are one link, and the frame is always one of the links.',
    body: [
      'A link is one rigid part, or several parts fixed together so that they cannot move against each other. A bent bar or a three-cornered plate is still one link.',
      'Two supports bolted to the same base are one link: the frame. Count the frame once, however many places it shows up in the drawing.',
      'Do not count a pin as a link. A pin is the connection between links. A part that has no joint at all is not part of the mechanism, so leave it out.'
    ] },
  { title: 'What each joint takes away',
    gist: 'A pin or a slide takes away two freedoms, and a contact that can slide takes away one.',
    body: [
      'Join two links with a pin. The second link can now only turn about that pin. Of its three freedoms one is left, so the pin has taken away two.',
      'A slide does the same in another way. The block can only move along its guide, so again two freedoms are gone.',
      'A contact joint is weaker. Think of a cam and its follower. A cam is a turning part with a shaped edge, and the follower is the part that the edge pushes. The two parts stay touching, but they can slide and turn against each other. Only one motion is stopped: moving apart, or into each other. So this kind of contact takes away one freedom.'
    ] },
  { title: 'One pin through three links',
    gist: 'A pin that joins k links counts as k − 1 joints.',
    body: [
      'A joint is between two links. When three bars share one pin, pick one bar as the base. The second bar is pinned to the base: one joint. The third bar is pinned to the base too: a second joint.',
      'There is nothing more to count. Once both bars are pinned to the base, they are already pinned to each other.',
      'So one pin through three links counts as two joints, and one pin through four links counts as three. The rule is: a pin through k links counts as k − 1 joints.',
      'The frame is a link here too. A fixed pin that carries two bars joins three links.'
    ],
    figure: { caseId: 'F03', title: 'Three bars on pin C' } },
  { title: 'The mobility count',
    gist: 'Mobility = 3 × (links − 1) − 2 × (pins and slides) − (contacts).',
    body: [
      'Start with the freedoms of the moving links. Then take away what the joints remove. This sum is the mobility count. Its engineering name is the Kutzbach criterion.',
      'Write n for the number of links counting the frame, j₁ for the number of pin and slide joints, and j₂ for the number of contact joints. The mobility M is then M = 3(n − 1) − 2j₁ − j₂.',
      'The drawing shows a four-bar. The crank is the bar you turn. The rocker is the bar on the other fixed pin, which swings. The coupler joins the two.',
      `Example, the four-bar in the drawing: n = ${fourBar.n} and j₁ = ${fourBar.j1}, so M = ${sum(fourBar)}.`
    ],
    list: [
      'Find the frame, then count the links.',
      'Count the pins and the slides. Count a shared pin as k − 1.',
      'Count the contacts that can slide.',
      'Put the numbers in, and keep the sign of the answer.'
    ],
    figure: { caseId: 'F01', title: 'A four-bar: three bars and the frame' } },
  { title: 'What the number means',
    gist: 'Mobility is the number of separate inputs needed to hold every link in place.',
    body: [
      'M = 1 means one input is enough. In a four-bar, set the crank angle and every other link has its place. Most machines are built this way, because one motor can then drive everything.',
      'M = 2 means two inputs are needed. Hold one and the mechanism can still move.',
      'M = 0 means nothing can move. The assembly is a rigid frame, which engineers call a structure.',
      'M below 0 means the joints take away more freedoms than the links have. On paper the assembly is held too many times.',
      'The number does not tell you which link to drive, how far a link can turn, or how fast anything moves.'
    ] },
  { title: 'When the count can mislead',
    gist: 'The count assumes ordinary shapes, and joints that each take away something new.',
    body: [
      'The count looks only at how many links and joints there are. It never looks at lengths or angles. Four cases need care.',
      'A repeated joint. A block on two guides that are exactly parallel is held twice in the same way. The count takes away four freedoms where only two are really removed, so it gives a number that is too low.',
      `A repeated bar does the same. Take a four-bar whose opposite bars are equal. Pin in a third bar, equal and parallel to the two that swing. Then n = ${repeatedBar.n} and j₁ = ${repeatedBar.j1}, so M = ${sum(repeatedBar)}, and yet it still moves.`,
      'Bars in one straight line. Special shapes can lock, or shake a little, in ways the count does not show.',
      'A round part that can spin by itself, such as a disk or a roller. The count includes that spin, although it may move nothing else. The count does not say which part a freedom belongs to.',
      'A loose part. A part with no joint to the rest is not in the mechanism, so leave it out of the count.',
      'Treat the count as a first check. Engineers call its answer the nominal mobility, which means the mobility before the real shape is checked. It is right for ordinary shapes. The next topics show what the lengths decide.'
    ] }
];

export const jointTable = {
  head: ['Joint', 'What it still allows', 'Freedoms it takes away'],
  rows: [
    ['Pin (turning pair)', 'Turning about the pin', '2'],
    ['Slide (sliding pair)', 'Sliding along the guide', '2'],
    ['Contact that can slide, as between a cam and its follower (one kind of higher pair)', 'Sliding and turning', '1']
  ]
} as const;

export const slips = [
  ['Forgetting the frame', 'The frame is a link. Leave it out and the number of links is one too low, so the mobility comes out three too low.'],
  ['Counting a shared pin once', 'A pin through three links is two joints. Count it as one and the mobility comes out two too high.'],
  ['Reading the number as a speed or a force', 'Mobility only counts inputs. It says nothing about how fast or how hard.']
] as const;

/** An unmarked guess that the Experiment answers; the answer is not shown here. */
export const prediction = {
  question: 'Think of each input as one hand that holds a bar still. A four-bar needs one hand. Now pin one more bar across it, from corner to corner. How many hands will it need?',
  options: ['None', 'One', 'Two'],
  after: 'Keep that guess. In the Experiment choose "Braced four-bar", push it, and press "Count it" to check.'
} as const;

export const recap = {
  takeAway: 'Mobility is the number of separate inputs needed to hold every link in place.',
  ideas: [
    'Count the links, with the frame as one of them. Parts fixed together are one link.',
    'A pin or a slide is one joint. A pin through k links is k − 1 joints.',
    'M = 3(n − 1) − 2j₁ − j₂. Keep the sign of the answer.',
    'M = 1 needs one input, M = 2 needs two, and M = 0 is a rigid frame.',
    'The count is a first check. It does not look at lengths or angles.'
  ],
  table: [
    ['n', 'Number of links, counting the frame'],
    ['3(n − 1)', 'Freedoms of the moving links before any joint is added'],
    ['j₁', 'Number of pin and slide joints; a pin through k links counts as k − 1'],
    ['j₂', 'Number of contact joints that can slide'],
    ['2j₁ + j₂', 'Freedoms the joints take away'],
    ['M = 3(n − 1) − 2j₁ − j₂', 'Mobility: the number of separate inputs needed']
  ],
  answer: [
    // The Overview asks: "If you hold the boom still, can the stick still move?"
    'Your first question: yes, the stick can still move. Hold the boom still and the stick still swings on its pin, and so does the bucket. Holding one input out of three leaves two.',
    `The excavator arm: the machine body is the frame, and the boom, the stick and the bucket are three bars pinned end to end. So n = ${arm.n} and j₁ = ${arm.j1}, and M = ${sum(arm)}. Three inputs are needed, which is why the arm has three cylinders. The drawing leaves the cylinders out. Each one would add ${more.links} links, its tube and its rod, and ${more.joints} joints, a pin at each end and a slide. That changes M by 3 × ${more.links} − 2 × ${more.joints} = ${3 * more.links} − ${2 * more.joints} = ${armWithCylinder.mobility - arm.mobility}.`,
    `The engine: the frame, the crank, the rod and the piston are ${engine.n} links. Three pins and one slide are ${engine.j1} joints. So M = ${sum(engine)}. One input, the crankshaft, places every part.`
  ],
  limits: [
    'The links are ideal rigid parts that move in one flat plane.',
    'The count gives no force, speed or size.',
    'It does not say which link to drive, or how far a link can turn.',
    'A repeated joint or bar, bars in one straight line and other special shapes need a check of the real geometry.'
  ],
  recall: [
    { objective: 'LO1', prompt: 'A fixed pin carries two bars. How many joints does it count as?', answer: 'Two. The pin joins three links: the frame and the two bars. Three links on one pin count as 3 − 1 = 2 joints.' },
    { objective: 'LO2', prompt: 'A count gives M = 2. What does that tell you?', answer: 'Two separate inputs are needed. If you hold only one of them, the linkage can still move.' },
    { objective: 'LO2', prompt: 'Why can a count come out too low?', answer: 'A joint that only repeats what another joint already does takes nothing more away. The count subtracts it all the same.' }
  ],
  glossary: [
    ['Link', 'one rigid part, or parts fixed together.'],
    ['Frame', 'the link that is fixed.'],
    ['Joint', 'a connection that lets two links move against each other in a limited way.'],
    ['Contact joint', 'a place where two parts stay touching and can slide and turn against each other.'],
    ['Freedom', 'one separate way a part can move.'],
    ['Input', 'one motion that you control.'],
    ['Mobility', 'the number of separate inputs needed; also called degrees of freedom.'],
    ['Mobility count', 'the sum M = 3(n − 1) − 2j₁ − j₂. Its engineering name is the Kutzbach criterion.'],
    ['Nominal mobility', 'the answer of the count, before the real shape is checked.'],
    ['Structure', 'an assembly with mobility 0, which cannot move.']
  ],
  next: { title: 'Four-bar chain and inversions', path: '/lab/M03/intro' }
} as const;

// Stable content identifiers (master L4). They never appear on a learner screen.
export const activityIds = ['M02-A001', 'M02-A002'] as const; // A001 "Count it", A002 "How many hands?" (both in the Experiment)
export const workedIds = ['M02-P001', 'M02-P002', 'M02-P003', 'M02-P004'] as const;
export const practiceIds = ['M02-P005', 'M02-P006', 'M02-P007', 'M02-P008'] as const;
export const questionIds = ['M02-P009', 'M02-P010', 'M02-P011', 'M02-P012', 'M02-P013', 'M02-P014', 'M02-P015', 'M02-P016'] as const;
/** Each objective of topic.ts mapped to its activity, worked examples, practice problems and questions. */
export const learningMap = [
  { objective: 'LO1', activity: activityIds[0], worked: [workedIds[0], workedIds[1]], practice: [practiceIds[0], practiceIds[1]], questions: questionIds.slice(0, 4) },
  { objective: 'LO2', activity: activityIds[1], worked: [workedIds[2], workedIds[3]], practice: [practiceIds[2], practiceIds[3]], questions: questionIds.slice(4) }
] as const;
