// M04 reading content: Overview, Concepts and Recap for the in-line slider-crank (frame fixed, line of stroke through the crank pivot).
// Scope limits of the chapter SSOT are kept: no sentence says which fixed link gives which machine (OI-02), and the 50 mm crank of the Experiment is not used here (OI-06).
// Numbers in the examples are computed from the M04 model through content.ts and checked by tests/content.test.ts against the independent reference.
// The example linkage is newly authored (OI-14). Wording is draft and has had no faculty review.
import { ends, position } from './content';
import { GUESSES, START_CRANK } from './station';
import { f } from '../../src/shared/learning/authoring';

/** Used in "Study each worked example of ..." and "Try every question on ...". */
export const TOPIC_TITLE = 'the slider-crank';

/** The linkage drawn in the figures and used in the Concepts examples, in millimetres and degrees. */
export const EXAMPLE = { r: 35, l: 125, deg: 40 } as const;
const pose = position(EXAMPLE.r, EXAMPLE.l, EXAMPLE.deg), quarter = position(EXAMPLE.r, EXAMPLE.l, 90), dead = ends(EXAMPLE.r, EXAMPLE.l);
export const example = { pose, quarter, dead } as const;

export const overview = {
  question: 'How far does the piston travel?',
  paragraphs: [
    'In a piston compressor a motor turns a shaft round and round. The piston has to move to and fro in a straight cylinder. A short crank on the shaft and a connecting rod join the two motions.',
    'This mechanism is called a slider-crank. A piston engine uses the same parts the other way round: there the sliding piston turns the shaft.',
  ],
  guessTitle: 'Make a guess first',
  guess: `A crank is ${START_CRANK} mm long. How far does the piston travel from one end of its movement to the other: ${GUESSES.map((g) => `${g * START_CRANK} mm`).join(', ').replace(/, ([^,]*)$/, ' or $1')}?`,
  guessNote: 'Keep your guess in mind. You can test it in the Experiment, which has this crank. Concepts then asks whether a longer rod would change the answer.',
  scope: 'These pages cover one arrangement: the frame is the fixed link, and the centre line of the cylinder passes through the crank pivot, the pin that the crank turns about. The same four links make other machines when a different link is held fixed. That part of the topic is still to come.',
  prior: [
    { to: '/lab/M01/concepts', label: 'Links and joints', text: 'A pin joint lets two parts turn about a pin. A sliding joint lets one part slide along another.' },
    { to: '/lab/M02/experiment', label: 'Counting freedoms', text: 'A mechanism with one freedom needs one input. Here the input is the crank angle.' },
  ],
} as const;

export interface Concept {
  readonly id: string;
  readonly title: string;
  /** One sentence shown first; the full text opens on request. */
  readonly gist: string;
  readonly body: readonly string[];
  readonly equation?: string;
  readonly example?: string;
  readonly figure?: 'parts' | 'triangles' | 'ends';
  readonly check?: 'quarter' | 'rod';
}
export const concepts: readonly Concept[] = [
  { id: 'links', title: 'Four links and four joints', figure: 'parts',
    gist: 'A frame, a crank, a rod and a piston are joined by three pin joints and one sliding joint.',
    body: [
      'The frame is the fixed link. It carries the crank pivot O and the cylinder.',
      'The crank OA turns about O. The rod AB is pinned to the crank at A and to the piston at B. The piston slides in the cylinder.',
      'The Experiment draws the same four links in a plainer way. A block stands for the piston and a bar for the cylinder. The piston is the sliding link, or slider, which gives the slider-crank its name.',
      'So there are pin joints at O, A and B, and one sliding joint between the piston and the cylinder. The four links join up in a closed loop. The cylinder is on one side of O, so one input, the crank angle, fixes the position of every link.',
    ] },
  { id: 'paths', title: 'A circle and a straight line',
    gist: 'The crank pin A goes round a circle. The piston pin B stays on one straight line.',
    body: [
      'Pin A is always the crank length r from the pivot O. So A moves on a circle of radius r.',
      'The cylinder lets pin B move only along one straight line. This line is called the line of stroke. On these pages it passes through O.',
      'The rod keeps A and B a fixed distance l apart. As A goes round, the rod tilts, and B has to slide along the line to keep that distance.',
    ] },
  { id: 'position', title: 'Find the piston from the crank angle', figure: 'triangles',
    gist: 'Two right triangles give the distance of the piston pin from the crank pivot.',
    body: [
      'Measure the crank angle θ from the line of stroke, anticlockwise. At θ = 0° the crank points at the piston.',
      'Drop a perpendicular from A to the line of stroke. Call its foot C. In triangle OCA, OC = r cos θ and AC = r sin θ.',
      'In triangle ACB the rod AB is the longest side. So CB = √(l² − AC²). The piston pin is at x = OC + CB from O.',
      'Between 90° and 270° cos θ is negative. C is then on the other side of O, and OC is taken away.',
      'Between 180° and 360° sin θ is negative, because A is on the other side of the line. AC is a length, so drop the minus sign.',
    ],
    equation: 'x = r cos θ + √(l² − r² sin² θ)',
    example: `Example: crank ${EXAMPLE.r} mm, rod ${EXAMPLE.l} mm, θ = ${EXAMPLE.deg}°. OC = ${f(pose.oc, 2)} mm, AC = ${f(pose.ac, 2)} mm, CB = ${f(pose.cb, 2)} mm, so x = ${f(pose.x, 2)} mm.` },
  { id: 'ends', title: 'Dead centres and stroke', figure: 'ends', check: 'rod',
    gist: 'The piston turns back where the crank and the rod lie in one line. The distance between these two places is the stroke.',
    body: [
      'At θ = 0° the crank points at the piston. Crank and rod are stretched out in one line, so x = l + r. This is the extended dead centre. The piston pin is as far from O as it can go.',
      'At θ = 180° the crank points away from the piston. The rod lies back over the crank, so x = l − r. This is the folded dead centre. The piston pin is as near to O as it can come.',
      'At each dead centre the piston stops for an instant and turns back. The crank does not stop.',
      'In an engine the extended dead centre is also called top dead centre, and the folded one bottom dead centre.',
      'The stroke is the distance between the two dead centres. The rod length cancels out. This holds when the rod is longer than the crank and the line of stroke passes through O. A longer rod moves both dead centres further from O by the same amount, so the stroke stays the same.',
    ],
    equation: 'stroke = (l + r) − (l − r) = 2r',
    example: `Example: crank ${EXAMPLE.r} mm, rod ${EXAMPLE.l} mm. The dead centres are at ${f(dead.far, 0)} mm and ${f(dead.near, 0)} mm from O. The stroke is ${f(dead.stroke, 0)} mm.` },
  { id: 'quarter', title: 'Where is the piston after a quarter turn?', check: 'quarter',
    gist: 'Mid-stroke is half way between the two dead centres. Work out where the piston pin is when the crank has made a quarter turn.',
    body: [
      'Mid-stroke is at x = l, half way between l + r and l − r.',
      'At θ = 90° the crank pin is r from the line of stroke. The tilted rod then reaches only √(l² − r²) along the line. That is less than l.',
      'So at a quarter turn the piston pin has already passed mid-stroke. It covers more than half the stroke in the first quarter turn from the extended dead centre, and less than half in the second.',
    ],
    equation: 'x at 90° = √(l² − r²)',
    example: `Example: crank ${EXAMPLE.r} mm, rod ${EXAMPLE.l} mm. At 90° x = ${f(quarter.x, 0)} mm, which is ${f(dead.mid - quarter.x, 0)} mm past mid-stroke at ${f(dead.mid, 0)} mm. The piston moves ${f(dead.far - quarter.x, 0)} mm in the first quarter turn and ${f(quarter.x - dead.near, 0)} mm in the second.` },
];

/** Symbols used on these pages. One length unit throughout; angles in degrees. */
export const symbols = [
  ['r', 'Crank length OA', 'mm'],
  ['l', 'Rod length AB', 'mm'],
  ['θ', 'Crank angle, anticlockwise from the line of stroke (the straight path of the piston pin), 0° pointing at the piston', 'degrees'],
  ['x', 'Distance of the piston pin B from the crank pivot O', 'mm'],
] as const;

/** Unmarked one-tap checks in Concepts. Each sits above the full explanation that answers it. Nothing is stored. */
export const checks = {
  quarter: { task: 'The crank has made a quarter turn from the extended dead centre. Where is the piston pin?',
    options: ['Exactly at mid-stroke', 'Not yet at mid-stroke', 'Already past mid-stroke'], answer: 2,
    slips: ['This takes equal turns of the crank to give equal travel of the piston.', 'This has the tilted rod reach further along the line than its own length. Compare the two.', ''],
    explanation: 'The tilted rod reaches less far along the line than its own length, so the pin is already past the middle.' },
  rod: { task: 'The rod is changed for a longer one. The crank is not changed. What happens to the stroke?',
    options: ['It gets longer', 'It gets shorter', 'It stays the same'], answer: 2,
    slips: ['This counts the longer rod at the extended dead centre only. Look at the folded dead centre as well.', 'This counts the longer rod at the folded dead centre only. Look at the extended dead centre as well.', ''],
    explanation: 'Both dead centres move further from the crank pivot by the same amount, so the distance between them does not change.' },
} as const;

export const assumptions = 'These pages use an ideal model: rigid links and pins with no play. They give positions only. Speeds and forces come in later topics. The line of stroke passes through the crank pivot and the rod is longer than the crank. If the line is moved off the pivot, the stroke is no longer exactly twice the crank. That case is not covered here.';

export const recap = {
  ideas: [
    'A slider-crank has four links: frame, crank, rod and piston. Three pin joints and one sliding joint connect them.',
    'The crank pin moves on a circle. The piston pin moves on the line of stroke. The rod keeps them a fixed distance apart.',
    'Two right triangles give the piston position for any crank angle.',
    'At a dead centre the crank and the rod lie in one line, and the piston turns back.',
    'The stroke is twice the crank length when the line of stroke passes through the crank pivot. A longer rod does not change it.',
  ],
  /** Quantity, formula, condition. */
  table: [
    ['Crank pin from the line of stroke', 'AC = r sin θ', 'Drop the minus sign beyond θ = 180°'],
    ['Piston pin from the crank pivot', 'x = r cos θ + √(l² − r² sin² θ)', 'Rod longer than the crank'],
    ['Extended dead centre', 'x = l + r', 'θ = 0°'],
    ['Folded dead centre', 'x = l − r', 'θ = 180°'],
    ['Stroke', '2r', 'Line of stroke through the crank pivot'],
    ['Mid-stroke', 'x = l', 'Reached before θ = 90° as the crank turns from 0°'],
  ],
  mistake: 'A quarter turn of the crank does not bring the piston to mid-stroke. At θ = 90° the piston pin is √(l² − r²) from O. That is less than l, so it is past mid-stroke, on the crank side.',
  limits: 'Ideal rigid links and pins with no play. Positions only: no speed, force or pressure. The line of stroke passes through the crank pivot and the rod is longer than the crank. Machines made by holding a different link fixed are not covered yet.',
  /** One recall prompt per objective. The answers restate the Concepts text. Nothing is stored. */
  recall: [
    { objective: 'LO1', prompt: 'Why does the piston pin slide along a line while the crank pin goes round a circle?', answer: 'The crank pin is always one crank length from the pivot, so it goes round a circle. The cylinder lets the piston pin move only along the line of stroke. The rod has a fixed length, so it tilts and moves the piston pin along that line.' },
    { objective: 'LO2', prompt: 'How do you get the stroke from the two dead centres?', answer: 'Subtract one from the other: (l + r) − (l − r) = 2r. Only the crank length is left.' },
  ],
  /** The next topic's Experiment exists on the development branch today; its Overview is written in a separate change, so the link does not depend on it. */
  next: { to: '/lab/M05/experiment', label: 'Next topic: Quick-return mechanisms' },
} as const;
