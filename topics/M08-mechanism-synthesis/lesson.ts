// M08 reading text: Overview, Concepts and Recap. Preview only; draft wording newly written for this lesson, no faculty review
// (chapter SSOT OI-04). Every number in a sentence is computed from the model through content.ts and checked by
// tests/content.test.ts against the independent reference. Nothing here is marked: the three kinds of synthesis task and the
// arm of a peg on a centre line are reading only (topic SSOT, "Written sections").
import { blade, cases, lineText, moveOf, n, pivoted, pt, tried } from './content';
import type { FigureSpec } from './content';

const cl = cases['figure-line'], L = moveOf(cl);
const cp = cases['figure-pivot'], S = pivoted(cp);
const cm = cases['figure-miss'], M = tried(cm, cm.peg);
const cs = cases['figure-slide'], Z = blade(cs);
const ct = cases['recap-transfer'], T = pivoted(ct);
const peg = (i: number) => L.pegs[i] ?? (() => { throw new Error('M08 lesson: no such peg'); })();
const slideMove = [cs.A2[0] - cs.A1[0], cs.A2[1] - cs.A1[1]] as const;
/** The last question of Concepts: a mark that moves this far (mm) while the blade turns this little (degrees). */
export const nearSlide = { move: 40, turn: 1 } as const;
const farArm = nearSlide.move / (2 * Math.sin((nearSlide.turn * Math.PI) / 360));

/** The figure beside each concept and in the Overview, drawn from the model by Figure.tsx. */
export const figures: Readonly<Record<string, FigureSpec>> = {
  overview: { id: 'figure-pivot', layers: ['lines', 'pivot'] },
  line: { id: 'figure-line', layers: ['lines', 'peg'] },
  pivot: { id: 'figure-pivot', layers: ['lines', 'pivot'] },
  turn: { id: 'figure-pivot', layers: ['pivot', 'arms'] },
  miss: { id: 'figure-miss', layers: ['pivot', 'peg', 'landing'] },
  slide: { id: 'figure-slide', layers: ['lines'] },
};

export const overview = {
  heading: 'Where must the pivot go?',
  paragraphs: [
    'A windscreen wiper is a rigid blade on an arm. The arm turns about one fixed pin, the pivot. The designer knows where the blade must rest and where it must end its sweep. What the designer does not yet know is where to put the pivot.',
    'This question runs the other way from most of this course. Until now you were given a mechanism and asked how it moves. Here you are given the movement and asked for the mechanism. Working out a mechanism from the movement it must give is called synthesis.',
    'This topic takes the simplest useful case: a blade with two set positions, carried from one to the other by a single pivot.',
  ],
  question: 'A blade must start in one set position and end in another. Is there a peg that carries it there, and is there more than one?',
  tryFirst: 'Pin a strip of card to a board with one drawing pin. Mark where the strip lies. Choose a second place for it and try to swing it there. Move the pin and try again. How many pin places work?',
  caption: 'A blade with marks A and B. Position 1 is dashed and position 2 is the green outline. The two straight lines are the centre lines: each holds every point equally far from the two places of one mark. They cross at the one pivot, C.',
  prior: [
    { to: '/lab/M03/concepts', label: 'Four-bar chain', text: 'A link that turns about a fixed pin carries every point of it round a circle about that pin.' },
    { to: '/lab/M07/experiment', label: 'Special linkages', text: 'There you were given a linkage and found how it moves. Here the question is turned round.' },
  ],
  maths: 'You will use Pythagoras, the middle of two points, and the sine of an angle.',
} as const;

export interface Concept {
  readonly id: string; readonly title: string; readonly gist: string; readonly body: readonly string[];
  /** A short list inside the body (the three kinds of task). */
  readonly list?: readonly (readonly [string, string])[];
  readonly equation?: string; readonly after: readonly string[];
  /** The caption of the figure in `figures` with the same id. A concept without a figure has none. */
  readonly caption?: string;
  readonly slip: string; readonly ask: readonly [string, string];
}
export const concepts: readonly Concept[] = [
  { id: 'synthesis', title: 'Analysis and synthesis',
    gist: 'Analysis starts from the mechanism. Synthesis starts from the movement you want.',
    body: [
      'In analysis the links and joints are given, and you find how the parts move. In synthesis the wanted movement is given, and you find links and joints that produce it.',
      'Designers sort the wanted movement into three kinds of task.',
    ],
    list: [
      ['Function generation', 'The angle of the output link must follow the angle of the input link in a set way. Example: a lever that must open a valve by set amounts.'],
      ['Path generation', 'One point must travel along a set path. Example: the hook of a crane that must move level.'],
      ['Motion generation', 'A whole body must pass through set positions, with its place and its direction both set. Example: a wiper blade.'],
    ],
    after: ['This topic is motion generation in its simplest form: one rigid body, two set positions, one pivot.'],
    slip: 'Treating a design task as trial and error: guessing a pivot and adjusting it. The two set positions fix the pivot, so you can construct it.',
    ask: ['A loader must lift its bucket from the ground to the tipping place, and the bucket must end tilted to pour. Which kind of task is this?', 'Motion generation. The place of the bucket and its direction are both set.'] },
  { id: 'line', title: 'One mark: a whole line of pegs',
    gist: 'A peg can carry a mark from one place to another only if it is equally far from both places.',
    body: [
      'A mark on a turning part moves on a circle about the peg. Its distance from the peg never changes. So if mark A must go from A1 to A2, the peg must be as far from A1 as from A2.',
      'All the points that are equally far from A1 and A2 lie on one straight line. It passes through the middle of the move and stands at right angles to it. This lesson calls it the centre line of the move. In geometry it is the perpendicular bisector of A1A2.',
      'So one mark alone leaves a whole line of pegs to choose from. The arm r of a peg depends on how far the peg stands from the middle of the move.',
    ],
    equation: 'r = √((l/2)² + t²)',
    after: [
      `Here l is the length of the move and t is how far the peg stands from the middle, along the centre line. In the figure the mark moves ${n(L.length)} mm, from A1 ${pt(cl.A1)} to A2 ${pt(cl.A2)}.`,
      `A peg at the middle ${pt(peg(0).at)} has the shortest arm, ${n(peg(0).reach, 1)} mm. A peg ${n(Math.abs(peg(1).t))} mm along the line, at ${pt(peg(1).at)}, has an arm of ${n(peg(1).reach, 1)} mm. A peg ${n(Math.abs(peg(2).t))} mm the other way, at ${pt(peg(2).at)}, has an arm of ${n(peg(2).reach, 1)} mm. All three carry the mark.`,
    ],
    caption: 'One mark and three of the pegs that can carry it. Each peg is on the centre line, and each arc passes through A1 and A2.',
    slip: 'Taking the middle of the move as the only possible peg. The middle is just the point of the centre line with the shortest arm.',
    ask: ['A peg stands off the centre line, nearer to A1 than to A2. What happens when the arm swings?', 'The mark keeps its starting distance from the peg. A2 is farther from the peg than that, so the mark can never reach A2.'] },
  { id: 'pivot', title: 'Two marks: one peg',
    gist: 'A rigid blade needs a peg that suits both marks at once. Only the crossing of the two centre lines does.',
    body: [
      'Two marks, A and B, fix where a rigid blade is. If both marks arrive at their targets, the whole blade arrives.',
      'The peg must be on the centre line of the move of A. It must also be on the centre line of the move of B. Two straight lines that are not parallel cross at exactly one point. So a blade that turns has exactly one pivot, C.',
    ],
    equation: 'CA1 = CA2 and CB1 = CB2',
    after: [
      `In the figure the centre lines are ${lineText(S.lineA.line)} and ${lineText(S.lineB.line)}. They cross at C ${pt(S.pivot)}. The pivot is ${n(S.armA, 1)} mm from A1 and from A2, and ${n(S.armB, 1)} mm from B1 and from B2.`,
      'The arm that joins the blade to the pivot can have any rigid shape. Only the place of the pivot matters.',
      'If both marks lie on one straight line with the pivot, their centre lines lie on top of each other. Then use another point of the blade as the second mark.',
    ],
    caption: 'Position 1 (dashed), position 2 (green outline), the two centre lines and the pivot C where they cross.',
    slip: 'Drawing a centre line between A1 and B1. A centre line belongs to one mark: it uses the first place and the second place of the same mark.',
    ask: ['Would a different pair of marks on the same blade give a different pivot?', 'No. Every point fixed to the blade moves on a circle about the same pivot, so its centre line passes through that pivot too.'] },
  { id: 'turn', title: 'How far the blade turns',
    gist: 'Every point of the blade turns through the same angle about the pivot. A point farther out moves farther.',
    body: [
      'Compare the direction from A to B in position 1 with the direction from A to B in position 2. The angle between them is the turn, θ. Anticlockwise is counted as positive.',
      'A blade can reach position 2 either way round. A turn of 90° anticlockwise ends where a turn of 270° clockwise ends. This lesson always gives the shorter way, from 0° to 180°.',
      'Each mark moves along an arc about the pivot. The straight line from its first place to its second is a chord of that arc. For a mark at a distance r from the pivot:',
    ],
    equation: 'chord = 2 r sin(θ/2)',
    after: [
      `In the figure mark A is ${n(S.armA, 2)} mm from the pivot and moves ${n(S.chordA, 2)} mm. So sin(θ/2) = ${n(S.chordA, 2)} ÷ (2 × ${n(S.armA, 2)}) = ${n(S.chordA / (2 * S.armA), 3)}, and θ = ${n(S.size, 1)}°, ${S.way}.`,
      `Mark B is farther out, ${n(S.armB, 1)} mm from the pivot, so it moves farther: ${n(S.chordB, 1)} mm. Its angle is the same.`,
    ],
    caption: 'The arms from the pivot to mark A in both positions, and to mark B in both positions. Each pair opens by the same angle.',
    slip: 'Measuring the angle between the two blade lines without starting from A both times. That can give 180° minus the turn.',
    ask: ['A point of the blade is twice as far from the pivot as mark A. How far does it move?', 'Twice as far as mark A. The chord is 2 r sin(θ/2), and θ is the same for every point.'] },
  { id: 'miss', title: 'A peg in the wrong place',
    gist: 'A peg beside the pivot still turns the blade to the right direction, but leaves it in the wrong place.',
    body: [
      'Suppose the wiper is mounted on a peg P that stands a distance d from the pivot, and is still turned through θ. The blade ends parallel to its target, because it has turned by the right amount.',
      'But the whole blade is shifted. Every point of it lands the same distance from its target. That distance is the miss.',
    ],
    equation: 'miss = 2 sin(θ/2) × d',
    after: [
      `In the figure the peg is at ${pt(cm.peg)}, which is d = ${n(M.d, 1)} mm from the pivot. With θ = ${n(S.size, 1)}°, 2 sin(θ/2) = ${n(S.rate, 2)}. So each mark lands ${n(M.miss, 1)} mm from its target.`,
      `Mark A lands at ${pt(M.landA, 1)} when its target is ${pt(cm.A2)}.`,
      'For a turn of 60° the miss equals d. A smaller turn hides part of the peg error. A half turn doubles it.',
    ],
    caption: 'The wiper after its full turn about the wrong peg P. The solid blade is parallel to the green target, and both marks miss by the same distance (red).',
    slip: 'Expecting the miss to equal the peg error. It does so only for a turn of 60°.',
    ask: ['Why is the miss the same at both marks?', 'The blade has turned through the right angle, so it is parallel to its target. A parallel blade is shifted by the same amount everywhere.'] },
  { id: 'slide', title: 'When no peg will do',
    gist: 'If the blade keeps its direction, the two centre lines are parallel, so they have no single crossing point. Then no pivot exists.',
    body: [
      'Sometimes position 2 is position 1 moved along without any turn. Then both marks make the same move, with the same length and the same direction. Their centre lines stand at right angles to that move, so they are parallel.',
      'Two separate parallel lines never cross, so no peg carries the blade. The blade has to slide along a straight guide instead.',
      'If the blade slides square to its own length, the two centre lines lie on top of each other. Still no peg works, because a swing about any peg changes the direction of the blade.',
    ],
    equation: 'θ = 0, so there is no pivot',
    after: [`In the figure both marks move ${n(slideMove[0])} across and ${n(slideMove[1])} up. The centre lines are ${lineText(Z.lineA.line)} and ${lineText(Z.lineB.line)}. Their left sides are the same and their right sides differ, so no point is on both.`],
    caption: 'A blade that keeps its direction. The two centre lines are parallel.',
    slip: 'Taking it for granted that two positions always have a pivot. Check the direction of the blade first.',
    ask: [`Mark A moves ${n(nearSlide.move)} mm while the blade turns by only ${n(nearSlide.turn)}°. Is there a pivot?`, `Yes, but it is far away. From chord = 2 r sin(θ/2), the pivot is about ${n(farArm / 1000, 1)} m from the mark. The centre lines are almost parallel, so they cross a long way off.`] },
];

export const symbols: readonly (readonly string[])[] = [
  ['A1, B1', 'The two marks of the blade in position 1', 'mm, mm'],
  ['A2, B2', 'The two marks of the blade in position 2', 'mm, mm'],
  ['C', 'The pivot: the one point the blade can turn about', 'mm, mm'],
  ['P', 'A peg that is tried as the pivot', 'mm, mm'],
  ['r', 'Arm: the distance from the pivot to a mark', 'mm'],
  ['θ', 'Turn of the blade the shorter way round, anticlockwise positive', 'degree'],
  ['l', 'Length of the move of one mark', 'mm'],
  ['t', 'Distance of a peg from the middle of a move, along the centre line', 'mm'],
  ['d', 'Peg error: the distance from a peg to the pivot', 'mm'],
];
export const limits = 'The model treats the blade and its arm as rigid and flat, and the peg as a perfect pin. It covers two set positions and one pivot only. Design work often asks for three positions, or for a four-bar linkage that guides the body without one fixed pin. Those methods are not part of this lesson. The model also says nothing about forces, about clearances, or about what stands in the way of the sweep.';

export const recap = {
  ideas: [
    'Synthesis starts from the wanted movement and finds the mechanism.',
    'A peg can carry a mark from one place to another only if it is on the centre line of that move.',
    'A rigid blade that turns between two set positions has exactly one pivot: the crossing of the centre lines of two of its marks.',
    'Every point of the blade turns through the same angle about the pivot. A point farther out moves farther.',
    'A peg a distance d from the pivot leaves every point of the blade 2 sin(θ/2) × d from its target.',
    'If the blade keeps its direction there is no pivot. It has to slide.',
  ],
  table: [
    ['Centre line of a move', '2(x2 − x1)x + 2(y2 − y1)y = x2² + y2² − x1² − y1²', 'All points equally far from (x1, y1) and (x2, y2)'],
    ['Arm of a peg on a centre line', 'r = √((l/2)² + t²)', 'Peg t from the middle of a move of length l'],
    ['Pivot', 'CA1 = CA2 and CB1 = CB2', 'The blade turns: θ is not 0'],
    ['Move of a mark', 'chord = 2 r sin(θ/2)', 'Mark at distance r from the pivot'],
    ['Miss of a wrong peg', 'miss = 2 sin(θ/2) × d', 'Peg d from the pivot, after the full turn θ'],
  ],
  recall: [
    { lo: 'LO1', prompt: 'How do you find the pivot of a blade from its two set positions?', answer: 'Draw the centre line of the move of mark A and the centre line of the move of mark B. The pivot is where they cross.' },
    { lo: 'LO2', prompt: 'A blade turns from one set position to another. Why is there only one pivot, and what does a peg beside it do?', answer: 'The peg must be on both centre lines. They are not parallel, so they cross only once. A peg beside the pivot turns the blade to the right direction but leaves it shifted by 2 sin(θ/2) × d.' },
  ],
  transfer: [
    `A hatch lies flat, with marks at A1 ${pt(ct.A1)} and B1 ${pt(ct.B1)}, in millimetres. It must swing to stand upright, with the marks at A2 ${pt(ct.A2)} and B2 ${pt(ct.B2)}. Where must the hinge be, and how far does the hatch turn?`,
    `The centre lines are ${lineText(T.lineA.line)} and ${lineText(T.lineB.line)}. They cross at ${pt(T.pivot)}, so the hinge goes there. The hatch turns ${n(T.size, 1)}° ${T.way}, and mark A is ${n(T.armA, 1)} mm from the hinge.`,
  ],
  glossary: [
    ['Synthesis', 'Working out a mechanism from the movement it must give.'],
    ['Analysis', 'Working out the movement of a given mechanism.'],
    ['Pivot', 'The fixed point a part turns about.'],
    ['Peg', 'A pin that is tried as the pivot.'],
    ['Centre line of a move', 'The line of all points equally far from the first and the second place of a mark. Its name in geometry is the perpendicular bisector.'],
    ['Arm', 'The distance from the pivot to a mark.'],
    ['Chord', 'The straight line between two points of a circle.'],
    ['Turn', 'The angle the blade rotates through between its two positions, the shorter way round.'],
    ['Miss', 'How far a mark lands from its target.'],
  ],
  next: { to: '/lab/K01/intro', label: 'Next topic: Relative velocity: four-bar' },
} as const;
