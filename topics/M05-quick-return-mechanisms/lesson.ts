// M05 reading sections: Overview, Concepts and Recap. Crank and slotted lever only (chapter SSOT OI-05: no Whitworth).
// Draft wording, not reviewed by faculty. Everyday words first, the engineering term second (chapter SSOT X10).
// Every example number is computed from the topic model through content.ts (the Experiment's shaper), never typed in;
// tests/content.test.ts checks the sentences below against the independent reference.
// Term (draft proposal, faculty item F-2 of the Chapter 1 audit is open): the learner reads "time ratio", defined as
// cutting time divided by return time, as in the Experiment. "Quick-return ratio" is named once in Concepts and once in the Recap glossary.
import { example, n, speedSum } from './content';

const e = example, s = e.shaper;
const alpha = n(e.alpha, 1), cut = n(e.cut, 1), back = n(e.back, 1), turn = n(e.turn, 2), cutTime = n(e.cutTime, 2), backTime = n(e.backTime, 2), ratio = n(e.ratio, 2), stroke = n(e.stroke, 1);

export const overview = {
  question: 'Why does the tool come back faster than it cuts?',
  story: [
    'A shaping machine, or shaper, planes a metal surface flat. Its tool is carried by a sliding block called the ram. The tool cuts while the ram moves one way. Then the ram has to come back before the next cut.',
    'The trip back removes no metal, so it is lost time. The motor turns the crank at a steady speed, and both trips cover the same distance. Yet the trip back takes less time.',
    'The reason is the shape of the drive, called the crank and slotted lever. In this topic you will see why it works. You will also work out how much time it saves.',
  ],
  guessTitle: 'Make a guess first',
  guess: `The crank of the shaper in the Experiment turns once every ${turn} seconds. How long does the cut take: half of that, or more? Play one full turn in the Experiment and count the marks to find out.`,
  figureTitle: 'The drive inside a shaper',
  // Refreshers, not gates: both topics are listed as prerequisites in the manifest.
  before: [
    { to: '/lab/M02/experiment', title: 'Mobility and mechanisms', why: 'One input sets the whole motion of a mechanism.' },
    { to: '/lab/M04/experiment', title: 'Single-slider crank inversions', why: 'A crank, a sliding block and a guide working together.' },
  ],
} as const;

export interface Concept { readonly title: string; readonly gist: string; readonly body: readonly string[]; readonly formula: string; readonly example?: string; readonly figure?: 'parts' | 'ends' }
export const concepts: readonly Concept[] = [
  {
    title: 'Name the parts', figure: 'parts',
    gist: 'A crank turns all the way round. It swings a slotted lever, and the lever pushes the ram through a rod.',
    body: [
      'The crank CB turns about the fixed pivot C. Its pin B carries a block that slides in the slot of the lever.',
      'The slotted lever swings about the fixed pivot O. It cannot turn all the way round.',
      'The pin P is fixed on the lever. It stands beside the slot, so the block can slide past it.',
      'The rod PR joins the pin P to the ram, and the ram slides along a straight rail.',
      'The distance OP stays the same. The distance OB does not, because the block slides along the slot as the crank turns.',
    ],
    formula: 'd = OC   ·   r = CB   ·   L = OP',
  },
  {
    title: 'Find where the ram turns back', figure: 'ends',
    gist: 'The ram stops and turns back when the lever is at one edge of its swing.',
    body: [
      'The pin B moves on a circle around C. The centre line of the lever always passes through O and B.',
      'The lever can swing only as far as the two lines from O that just touch the circle. These lines are the tangents.',
      'At each of these two positions the crank is at right angles to the lever, and the ram is at one end of its travel.',
      'The figure shows the pin B at both of these positions. The triangle OCB then has a right angle at B.',
      'Its angle at O is called α. It is half of the lever\'s swing.',
    ],
    formula: 'sin α = r / d',
    example: `In the Experiment d = ${s.d} mm and r = ${s.r} mm. So sin α = ${n(e.k, 2)} and α = ${alpha}°.`,
  },
  {
    title: 'Split one turn into the cut and the return',
    gist: 'The two turn-back positions split the circle of the crank pin into a long arc and a short arc.',
    body: [
      'The long arc is on the side away from O. The crank turns through 180° + 2α along it while the tool cuts.',
      'The short arc is on the side nearest to O. The crank turns through 180° − 2α along it while the tool returns.',
      'The two angles always add up to one full turn, 360°.',
      'In this topic the crank turns anticlockwise and the tool cuts while the ram moves left. If the crank turned the other way, the slow stroke would be the one to the right.',
    ],
    formula: 'cutting angle = 180° + 2α   ·   return angle = 180° − 2α',
    example: `With α = ${alpha}° the crank turns ${cut}° during the cut and ${back}° during the return.`,
  },
  {
    title: 'Turn the angles into times',
    gist: 'The crank turns steadily, so each stroke takes the same share of the time as its share of the turn.',
    body: [
      'At N rev/min one turn takes T = 60 / N seconds.',
      'The cutting time is T × cutting angle / 360°. The return time is T × return angle / 360°.',
      'The time ratio is the cutting time divided by the return time. It is also the cutting angle divided by the return angle.',
      'Books call it the quick-return ratio. Some books write it the other way up, as return time divided by cutting time, so check which one a question means.',
    ],
    formula: 'T = 60 / N   ·   time ratio = cutting time / return time = (180° + 2α) / (180° − 2α)',
    example: `At ${s.rpm} rev/min one turn takes ${turn} s. The cut takes ${turn} × ${cut} / 360 = ${cutTime} s and the return ${backTime} s. The time ratio is ${ratio}.`,
  },
  {
    title: 'Same distance, different time',
    gist: 'The ram travels the same distance each way, so the shorter time means a higher average speed.',
    body: [
      'The stroke S is the distance between the two ends of the ram\'s travel.',
      'The two end positions of the lever are mirror images about the line OC. So the pin P is equally far along OC in both.',
      'Between them P moves 2 × L × sin α sideways, at right angles to OC.',
      'The rail is at right angles to the line OC too, so the ram moves just as far. The stroke is S = 2 × L × r / d.',
      'This needs a rod long enough to keep the ram moving one way between its two ends. Then the height of the rail and the length of the rod do not change the stroke.',
      'Average speed is the stroke divided by the time. The return is not shorter. It is faster.',
      'The ram does not move at one speed. It stops for an instant at each end and is fastest near the middle.',
    ],
    formula: 'S = 2 L r / d   ·   average speed = S / time',
    example: `With L = ${s.L} mm the stroke is 2 × ${s.L} × ${s.r} / ${s.d} = ${stroke} mm. The average speed is ${speedSum(e, 'cut')} mm/s on the cut and ${speedSum(e, 'back')} mm/s on the return.`,
  },
  {
    title: 'Choose the crank for a time ratio',
    gist: 'Work backwards: the time ratio gives α, and α gives the crank radius.',
    body: [
      'Call the time ratio you want Q. Turning the formula around gives α = 90° × (Q − 1) / (Q + 1).',
      'Then the crank radius is r = d × sin α.',
      'With the other lengths unchanged, a longer crank gives a bigger α. That means a bigger time ratio and a longer stroke.',
      'The crank must stay shorter than the distance d between the fixed pivots. Otherwise the lever would not swing back and forth.',
    ],
    formula: 'α = 90° × (Q − 1) / (Q + 1)   ·   r = d sin α',
    example: `For a time ratio of ${ratio}: α = 90° × ${n(e.ratio - 1, 2)} / ${n(e.ratio + 1, 2)} = ${alpha}°, so r = ${s.d} × ${n(e.k, 2)} = ${s.r} mm.`,
  },
];

export const symbols: readonly (readonly [string, string, string])[] = [
  ['d', 'Distance between the fixed pivots O and C', 'mm'],
  ['r', 'Crank radius, C to the pin B', 'mm'],
  ['L', 'Lever length, O to the rod pin P', 'mm'],
  ['α', 'Half of the lever\'s swing', 'degrees'],
  ['N', 'Crank speed', 'rev/min'],
  ['T', 'Time for one turn of the crank', 's'],
  ['S', 'Stroke of the ram', 'mm'],
  ['Q', 'Time ratio, cutting time divided by return time', 'no unit'],
];

export const mistakes: readonly (readonly [string, string])[] = [
  ['"The return is quicker because it is shorter."', 'The ram travels the same stroke both ways. The crank just spends less of its turn on the return.'],
  ['"A faster motor gives a bigger time ratio."', 'A faster motor shortens both times by the same factor. The ratio depends only on r and d.'],
  ['"Use the distance from O to the crank pin as the lever length."', 'That distance changes as the block slides. Use the fixed pin P, a distance L from O.'],
];

// Shown at the top of Concepts, before any text that answers it. It is not reused as an assessment question.
export const think = {
  prompt: 'The motor is changed so that the crank turns twice as fast. Nothing else changes. Does the tool still spend the same share of each turn on the cut?',
  answer: 'Yes. Both times are halved, so each stroke keeps its share of the turn. The share is set by the lengths of the parts, not by the motor speed.',
} as const;

export const recap = {
  ideas: [
    'The crank turns steadily, but the two strokes of the ram use unequal parts of the turn.',
    'The ram turns back where the lever just touches the circle of the crank pin. There the crank is at right angles to the lever.',
    'Both strokes cover the same distance. The return is faster, not shorter.',
    'A longer crank, or fixed pivots closer together, gives a bigger time ratio.',
    'Motor speed changes the two times. It does not change the time ratio.',
  ],
  // Quantity, formula, the Experiment's shaper as the example.
  table: [
    ['Half of the lever\'s swing', 'sin α = r / d', `${alpha}°`],
    ['Cutting angle of the crank', '180° + 2α', `${cut}°`],
    ['Return angle of the crank', '180° − 2α', `${back}°`],
    ['Time for one turn', 'T = 60 / N', `${turn} s`],
    ['Cutting time', 'T × cutting angle / 360°', `${cutTime} s`],
    ['Return time', 'T × return angle / 360°', `${backTime} s`],
    ['Time ratio', 'cutting time / return time', ratio],
    ['Stroke of the ram', 'S = 2 L r / d', `${stroke} mm`],
    ['Crank radius for a time ratio Q', 'α = 90° × (Q − 1) / (Q + 1), r = d sin α', `${s.r} mm`],
  ],
  tableNote: `Example: the shaper of the Experiment, with d = ${s.d} mm, r = ${s.r} mm, L = ${s.L} mm and N = ${s.rpm} rev/min.`,
  limits: [
    'These formulas are for the crank and slotted lever with the crank shorter than the distance between the fixed pivots.',
    'The stroke formula needs the rail at right angles to the line through O and C. The rod must also be long enough to keep the ram moving one way between its two ends.',
    'The parts are taken as rigid and the crank speed as steady. Friction, forces, wear and loose fits are left out.',
    'The drive is a general shaper drive, not a particular machine. This is draft content that teachers have not yet reviewed.',
  ],
  recall: [
    { objective: 'LO1', prompt: 'Why does the return take less time when the distance is the same?', answer: 'The crank turns through a smaller angle during the return, 180° − 2α, at the same steady speed.' },
    { objective: 'LO1', prompt: 'Where is the crank when the ram turns back?', answer: 'At right angles to the slotted lever. The lever is then at one edge of its swing.' },
    { objective: 'LO2', prompt: 'What happens to the time ratio when the crank is made longer?', answer: 'It gets bigger. A longer crank makes sin α = r / d bigger, so the cutting angle grows and the return angle shrinks. The stroke grows too.' },
  ],
  glossary: [
    ['Crank', 'the link that turns all the way round and drives the others.'],
    ['Slotted lever', 'the swinging link with a slot in which the block on the crank pin slides.'],
    ['Ram', 'the sliding block that carries the tool.'],
    ['Stroke', 'the distance between the two ends of the ram\'s travel.'],
    ['Time ratio', 'cutting time divided by return time. Books call it the quick-return ratio.'],
  ],
  next: { to: '/lab/M06/intro', title: 'Double-slider inversions' },
} as const;
