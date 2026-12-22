// M03 written sections: the words of the Overview, the Concepts and the Recap. Numbers inside the text come from content.ts (the model).
// DRAFT wording, newly written for this lesson: no faculty review, no text taken from the lecture notes. Everyday words first, the engineering
// term second, one idea per sentence (chapter SSOT X10). No internal identifier appears in any string here. No inversion is tied to a
// named machine (chapter SSOT OI-02). The borderline case where the two sums are equal is named and shown in the Experiment; no problem asks about it (OI-06).
// Names (working conventions C1-01 and C1-17 of 22 December 2026, for faculty review): the everyday words come first, then the engineering name, once in
// Concepts and once in the Recap list of names.
import { examples, practice, questions, worked } from './content';
import type { FigureSpec } from './content';

/** What the learner can do at the end. Each outcome belongs to one objective of the topic manifest (topic.ts). */
export const outcomes = [
  { objective: 'LO1', text: 'Name the four links of a four-bar and find where they stand at one input angle.' },
  { objective: 'LO2', text: 'Test four lengths: can they close into a loop, and can any link turn all the way round?' },
  { objective: 'LO2', text: 'Say what the linkage becomes when a different link is fixed.' },
  { objective: 'LO1', text: 'Find how far a link swings when it cannot turn all the way round.' },
] as const;

export const overview = {
  heading: 'Four links, one loop',
  paragraphs: [
    'Pin four rigid bars end to end so that they close into a loop. Hold one bar still and turn the bar next to it. The other two bars have to follow.',
    'This is a four-bar chain. It is one of the most used mechanisms in machines.',
    'In the plant visit of this topic a beam engine is built this way. A short crank goes all the way round. A rod carries the motion to a long beam, and the beam only rocks up and down.',
  ],
  questionHeading: 'A question to carry with you',
  question: 'Keep the same four bars, but hold a different one still. Will the same bars still turn all the way round?',
  questionNote: 'Make a guess now. The experiment and the fifth idea in Concepts will tell you.',
  before: [
    { to: '/lab/M01/concepts', label: 'Links, joints and constrained motion', text: 'A link is a body treated as rigid. A pin joint lets two links turn relative to each other.' },
    { to: '/lab/M02/concepts', label: 'Mobility and mechanisms', text: 'A mechanism with one freedom needs one input to set every position.' },
  ],
  maths: 'You need addition, square roots, the cosine rule and the inverse cosine on a calculator. No calculus is used.',
} as const;

export interface Concept {
  readonly title: string;
  /** One sentence, shown first. It restates its own concept only. */
  readonly gist: string;
  readonly body: readonly string[];
  readonly rules?: readonly string[];
  readonly example?: string;
  readonly figure?: FigureSpec;
  readonly table?: { readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };
  /** A slip many learners make, and the correction. */
  readonly slip?: string;
  readonly check: { readonly question: string; readonly answer: string };
}

export const concepts: readonly Concept[] = [
  {
    title: 'Four links and four pins',
    gist: 'Four rigid links are pinned in a loop: a fixed link, an input, a coupler and an output.',
    body: [
      'A four-bar chain has four links joined by four pin joints. Each pin lets two links turn relative to each other.',
      'One link is held still. It is the fixed link, also called the frame. Its two pins, O and D, do not move.',
      'The input OA is the link you turn. The output DB is the other link pinned to the fixed link.',
      'The coupler AB joins the two moving pins, A and B. It carries the motion from the input to the output.',
      'A link that can turn all the way round is called a crank. A link that can only swing to and fro is called a rocker.',
    ],
    figure: examples.anatomy,
    check: { question: 'Which link is not pinned to the fixed link?', answer: 'The coupler AB. Both of its pins, A and B, move.' },
  },
  {
    title: 'One input sets every position',
    gist: 'Set the angle of the input, and every other link has to follow.',
    body: [
      'Turn the input to an angle. Pin A is now in a known place, because OA has a fixed length.',
      'Pin B must be one coupler length from A and one output length from D. In general two points fit, one on each side of the line AD.',
      'So one input angle leaves two possible shapes. The experiment opens on one of them and keeps to it until the links line up.',
      'Once you know which shape the linkage is in, one number, the input angle, sets every position. That is why a four-bar has one freedom. The count from the topic on mobility agrees.',
    ],
    rules: ['Freedoms = 3 × (links − 1) − 2 × (pin joints) = 3 × 3 − 2 × 4 = 1'],
    figure: examples.twoShapes,
    check: { question: 'The input angle is set. How many shapes can the linkage take?', answer: 'Two, one on each side of the line from A to D.' },
  },
  {
    title: 'Can the four links close?',
    gist: 'The longest link must be shorter than the other three added together.',
    body: [
      'Lay the three shorter links end to end in a straight line. That is the widest gap they can bridge.',
      'If the longest link is longer than that, the ends can never meet. There is no linkage.',
      'If it is exactly equal, the links can only lie in one straight line. They cannot move as a mechanism.',
      'Do this test first. The other rules only make sense for links that can close.',
    ],
    rules: ['Longest link < the other three added together'],
    example: examples.closeNo,
    check: { question: examples.closeFlatQuestion, answer: examples.closeFlatAnswer },
  },
  {
    title: 'Can a link turn all the way round?',
    gist: 'Add the shortest link to the longest. If that is less than the other two added together, a link can turn all the way round.',
    body: [
      'This is the shortest-plus-longest rule. Its engineering name is Grashof’s rule.',
      'If shortest + longest is less than the other two, the shortest link can turn all the way round relative to the links pinned to it.',
      'If shortest + longest is more than the other two, no link can turn all the way round. Every link only rocks, whichever link is fixed.',
      'If the two sums are exactly equal, all four links can fall into one line. That borderline is called a change point. The experiment has one to try, and no problem here asks about it.',
      'The order of the links does not matter for this test. It matters in the next idea.',
    ],
    rules: ['Shortest + longest < the other two added together'],
    example: examples.turnYes,
    check: { question: examples.turnNoQuestion, answer: examples.turnNoAnswer },
  },
  {
    title: 'Fix a different link',
    gist: 'The same four links move differently when a different link is held still.',
    body: [
      'Suppose the rule says a link can turn fully. What you then see depends on which link is fixed. Find the shortest link in the loop first.',
      'Holding a different link still is called an inversion. The links and their order round the loop stay the same. Only the fixed link changes.',
      'Now the order matters. Read “next to” and “opposite” from the order of the links round the loop.',
      'The table gives the three cases and their names. The names are used here only when a link can turn fully.',
      'If the rule says no link can turn fully, all links rock, whichever link is fixed. This lesson calls that loop a triple-rocker. Books do not agree on the name, so no problem asks for it.',
      'With the link opposite the shortest fixed, the shortest link is the coupler. It still turns fully relative to its two neighbours. To see that turn in the experiment, press “Carry on the other way” at each limit.',
    ],
    table: {
      head: ['Fixed link, when a link can turn fully', 'What the two links on the fixed link do', 'Name'],
      rows: [
        ['The shortest link', 'Both turn all the way round', 'Double-crank'],
        ['A link next to the shortest', 'The shortest turns all the way round; the other one rocks', 'Crank-rocker'],
        ['The link opposite the shortest', 'Both only rock', 'Double-rocker'],
      ],
    },
    slip: 'A common slip is to sort the lengths and then read the neighbours from the sorted list. Sort a copy for the sums only. Read the neighbours from the loop.',
    check: { question: 'In a crank-rocker you drive the rocker instead of the crank. Can the rocker now turn all the way round?', answer: 'No. The link you choose to drive moves no further than before. The lengths and the fixed link decide that.' },
  },
  {
    title: 'Where the motion stops',
    gist: 'A rocker stops where the two links that drive it fall into one straight line.',
    body: [
      'In a crank-rocker the output rocks between two end positions. At each end the input and the coupler lie in one straight line.',
      'At one end they are stretched out. The distance from O to B is then coupler + input.',
      'At the other end they are folded over each other. The input is the shortest link here, so the distance from O to B is then coupler − input.',
      'Each end gives a triangle O, D, B with three known sides. The cosine rule gives the angle at D. The difference between the two angles is the swing.',
      'An input that cannot turn fully stops in the same way. It stops where the coupler and the output fall into one line. The experiment stops there and offers two ways to go on.',
      'The angle between the coupler and the output at pin B is called the transmission angle. Near 90° the coupler turns the output well. Near 0° or 180° the two links are almost in one line, and the coupler hardly turns the output.',
      'This is a statement about shape only. This lesson works out no forces.',
    ],
    rules: [
      'AD² = OD² + OA² − 2 × OD × OA × cos(input angle)',
      'cos(angle at B) = (AB² + DB² − AD²) / (2 × AB × DB)',
      'cos(angle at D) = (OD² + DB² − OB²) / (2 × OD × DB)',
    ],
    figure: examples.swingEnds,
    check: { question: 'At the ends of the output’s swing, which two links are in one straight line?', answer: 'The input and the coupler.' },
  },
];

export const recap = {
  heading: 'Key ideas',
  ideas: [
    'A four-bar has four links and four pin joints. One link is fixed. One input angle sets every position.',
    'One input angle allows two shapes, one on each side of the line from A to D.',
    'The links close only if the longest is shorter than the other three added together.',
    'If shortest + longest is less than the other two, the shortest link can turn all the way round relative to its neighbours.',
    'Which links you see turning depends on the fixed link: the shortest, a neighbour of the shortest, or the link opposite it.',
    'A rocker stops where the two links that drive it fall into one line.',
  ],
  table: {
    head: ['Question', 'Test'],
    rows: [
      ['Can the links close?', 'Longest < the other three added together'],
      ['Can a link turn all the way round?', 'Shortest + longest < the other two added together'],
      ['A link can turn fully, and the shortest link is fixed', 'Double-crank: both links on the fixed link turn fully'],
      ['A link can turn fully, and a neighbour of the shortest is fixed', 'Crank-rocker: the shortest turns fully, the other link rocks'],
      ['A link can turn fully, and the link opposite the shortest is fixed', 'Double-rocker: both links on the fixed link rock'],
      ['No link can turn fully', 'All links rock, whichever link is fixed'],
      ['Distance from A to D', 'AD² = OD² + OA² − 2 × OD × OA × cos(input angle)'],
      ['Angle between coupler and output', 'cos(angle at B) = (AB² + DB² − AD²) / (2 × AB × DB)'],
      ['Ends of the output’s swing in a crank-rocker', 'OB = coupler + input, and OB = coupler − input'],
    ],
  },
  namesHeading: 'Names to know',
  /** Everyday words first, then the engineering name (working conventions C1-01 and C1-17, for faculty review). */
  names: [
    { plain: 'The link held still', meaning: 'The fixed link, also called the frame.' },
    { plain: 'A link that turns all the way round', meaning: 'A crank.' },
    { plain: 'A link that only swings to and fro', meaning: 'A rocker.' },
    { plain: 'Holding a different link still', meaning: 'An inversion of the same four links.' },
    { plain: 'The shortest-plus-longest rule', meaning: 'Grashof’s rule.' },
    { plain: 'A loop in which all links rock', meaning: 'A triple-rocker. Some books use another name.' },
    { plain: 'Lengths for which the two sums are equal', meaning: 'A change point: all four links can fall into one line.' },
    { plain: 'The angle between the coupler and the output', meaning: 'The transmission angle.' },
  ],
  slipsHeading: 'Two slips to avoid',
  slips: [
    'Looking at the fixed link before testing the lengths. If no link can turn fully, both links on the fixed link only rock, whichever link is fixed.',
    'Reading the neighbours of the shortest link from a sorted list. Read them from the order round the loop.',
  ],
  limitsHeading: 'What this lesson leaves out',
  limits: [
    'The links are ideal: perfectly rigid, with frictionless pins. Only positions are worked out. There are no forces, speeds or wear.',
    'The borderline case, where shortest + longest equals the other two, can be tried in the experiment. No problem here asks about it.',
    'A drawing of the links does not show whether real parts would collide.',
    'This is a draft. The wording and the numbers have not yet been reviewed by faculty.',
  ],
  recallHeading: 'Check what you remember',
  recallNote: 'Answer each question in your head before you open it.',
  /** One recall prompt per outcome, in order. Each answer restates the Concepts text. */
  recall: [
    { prompt: 'What does the coupler do, and why does it differ from the other moving links?', answer: 'It carries the motion from the input to the output. It is the only link that is not pinned to the fixed link.' },
    { prompt: 'Which test comes first: closing or turning?', answer: 'Closing. The longest link must be shorter than the other three added together. The turning rule only makes sense for links that can close.' },
    { prompt: 'A link can turn fully. Which fixed link gives a double-rocker?', answer: 'The link opposite the shortest link in the loop.' },
    { prompt: 'Where is the output of a crank-rocker at the ends of its swing?', answer: 'Where the input and the coupler lie in one straight line: stretched out at one end, folded over each other at the other.' },
  ],
  next: { to: '/lab/M04/intro', label: 'Next topic: Single-slider crank inversions' },
} as const;

// Stable content identifiers (topic SSOT section 2C). They are never shown to the learner.
export const workedIds = worked.map(t => t.id), practiceIds = practice.map(t => t.id), questionIds = questions.map(t => t.id);
/** The three activity groups of the Experiment, by the names the chapter gives them. */
export const activities = ['Turn the crank', 'Change a length', 'Fix a different link'] as const;
/** Outcome by outcome: the manifest objective, the Experiment activity, one worked problem, one practice problem and two questions. */
export const learningMap = outcomes.map((o, i) => {
  const n = (i + 1) as 1 | 2 | 3 | 4;
  return {
    outcome: n, objective: o.objective, activity: activities[[0, 1, 2, 0][i]!]!,
    worked: worked.filter(t => t.outcome === n).map(t => t.id), practice: practice.filter(t => t.outcome === n).map(t => t.id), questions: questions.filter(t => t.outcome === n).map(t => t.id),
  };
});
