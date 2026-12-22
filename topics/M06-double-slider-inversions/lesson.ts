// M06 reading text: Overview, Concepts and Recap. Preview only; draft wording newly written for this lesson, no faculty review.
// Every number in a sentence is computed from the model through content.ts and checked by tests/content.test.ts.
// The three machines are treated separately; nothing here says which fixed link gives which machine (chapter SSOT OI-03).
import { f } from '../../src/shared/learning/authoring';
import { cases, oldham, trammel, trammelFor, yoke } from './content';
import type { Machine } from './TryDoubleSlider';

/** show: what a figure of a problem draws. 'machine' is the machine as given, without the path and sizes the problem asks for. 'path' is for a design problem: only the wanted path, because the machine is the answer. Left out, the figure draws everything (Overview and Concepts). */
export type FigureSpec = { readonly v: readonly [number, number]; readonly deg: number } & ({ readonly m: Machine; readonly show?: 'machine' } | { readonly m: 'trammel'; readonly show: 'path' });
const ct = cases['figure-trammel'], cy = cases['figure-yoke'], co = cases['figure-oldham'];
const T = trammel(ct.toV, ct.toH, ct.deg), Y = yoke(cy.r, cy.deg), O = oldham(co.e, co.deg);
const c13 = cases['M06-P013'], design = trammelFor(c13.width, c13.height, c13.deg);
const cr = cases['recap-transfer'], oval = trammelFor(cr.width, cr.height);

/** The figure of each concept and of each worked example, drawn by the Experiment's own stage from the model. */
export const figures: Record<string, FigureSpec> = {
  trammel: { m: 'trammel', v: [ct.toV, ct.toH], deg: ct.deg },
  yoke: { m: 'yoke', v: [cy.r, 0], deg: cy.deg },
  oldham: { m: 'oldham', v: [co.e, 0], deg: co.deg },
  'M06-P011': { m: 'trammel', v: [cases['M06-P011'].toV, cases['M06-P011'].toH], deg: cases['M06-P011'].deg, show: 'machine' },
  'M06-P013': { m: 'trammel', v: [design.toV, design.toH], deg: c13.deg, show: 'path' },
  'M06-P015': { m: 'yoke', v: [cases['M06-P015'].r, 0], deg: cases['M06-P015'].deg, show: 'machine' },
  'M06-P017': { m: 'oldham', v: [cases['M06-P017'].e, 0], deg: cases['M06-P017'].deg, show: 'machine' },
};
/** The caption under the figure of a worked example, after "Worked example n". */
export const figureNotes = {
  machine: 'as given, drawn to scale. The answers are left off the drawing.',
  path: 'as given: the wanted path, drawn to scale. The trammel is left off, because finding it is the task.',
} as const;

export const overview = {
  heading: 'Two sliding joints, three useful machines',
  paragraphs: [
    'One tool traces an oval. One drive pushes a part to and fro. One coupling joins two shafts that are not in line. They look like three unrelated machines, yet each works with two sliding joints and two turning joints.',
    'In this topic you meet them one at a time: the elliptical trammel, the Scotch yoke and the Oldham coupling. For each one you find where its parts are for any position of the handle.',
  ],
  question: 'Each slider can only move along a straight line. How, then, can a dot on the bar trace an oval, and how can a pin going round in a circle push a part straight to and fro?',
  tryFirst: 'Stand a ruler against a wall, with its lower end on the desk. Let the lower end slide away from the wall. Watch the middle of the ruler. Does it move in a straight line?',
  caption: 'An elliptical trammel. Sliders A and B each move along one straight guide. The dot P on the bar traces the dashed path.',
  prior: [
    { to: '/lab/M01/concepts', label: 'Links and joints', text: 'A turning joint lets two parts rotate about a pin. A sliding joint lets one part move along a straight guide.' },
    { to: '/lab/M02/experiment', label: 'Mobility', text: 'With one part held still, each of these machines has one freedom. One handle moves everything.' },
  ],
  maths: 'You will use the sine and the cosine of an angle.',
} as const;

export const shared = {
  heading: 'What the three machines share',
  text: 'Each machine has four parts joined in a ring. Two of the joints are sliding joints. The other two are turning joints: pins and bearings. With one part held still, one handle moves all the rest.',
  rows: [
    ['Elliptical trammel', 'Slider A on the horizontal guide. Slider B on the vertical guide.', 'A dot on the bar traces an ellipse.'],
    ['Scotch yoke', 'The sliding piece along the slot of the yoke. The yoke along its guide.', 'Turning becomes straight travel, to and fro.'],
    ['Oldham coupling', 'The middle disc on the input hub. The middle disc on the output hub.', 'Turning passes between two parallel shafts that are set apart.'],
  ],
  parts: [
    ['Elliptical trammel', 'the frame with its two guides, slider A, slider B and the bar.'],
    ['Scotch yoke', 'the frame, the crank, the sliding piece on the crank pin and the yoke.'],
    ['Oldham coupling', 'the frame, the input hub, the middle disc and the output hub.'],
  ],
  yokePiece: 'In the Scotch yoke the fourth part is small. It is the piece that turns on the crank pin and slides in the slot. The drawings show it as a small block on the pin.',
  separate: 'The three machines are treated separately here. Which one you get by fixing a different link of the same chain is not shown here yet.',
} as const;

export const symbols: readonly (readonly [string, string, string])[] = [
  ['q', 'Handle angle: how far the machine has been turned from its 0° position', 'degrees'],
  ['a, b', 'Trammel: distance from the dot P to slider B, and to slider A', 'mm'],
  ['x, y', 'Trammel: position of the dot, across (right is positive) and up (up is positive) from the crossing of the guides', 'mm'],
  ['r', 'Scotch yoke: crank length, from the bearing O to the pin Q', 'mm'],
  ['X', 'Scotch yoke: position of the yoke, from the middle of its travel (right is positive)', 'mm'],
  ['h', 'Scotch yoke: position of the pin along the slot, from its middle (up is positive)', 'mm'],
  ['e', 'Oldham coupling: offset, the distance between the two shaft axes', 'mm'],
  ['s, t', 'Oldham coupling: disc centre C from the input shaft A along the input slot, and from the output shaft B along the output slot', 'mm'],
];

export interface Concept { readonly id: 'trammel' | 'yoke' | 'oldham'; readonly title: string; readonly gist: string; readonly body: readonly string[]; readonly equation: string; readonly after: readonly string[]; readonly caption: string; readonly slip: string; readonly ask: readonly [string, string] }
export const concepts: readonly Concept[] = [
  { id: 'trammel', title: 'Elliptical trammel',
    gist: 'The dot reaches as far across as its distance from slider B, and as far up as its distance from slider A.',
    body: [
      'Slider A moves only along the horizontal guide. Slider B moves only along the vertical guide. A rigid bar is pinned to both, so the two sliders must move together.',
      'Mark a dot P on the bar between the two sliders, b from slider A and a from slider B. Measure x across and y up from the crossing of the guides.',
      'The handle angle q is 0° when slider A is as far right as it goes, and it grows as slider B moves up. Up to 90° it is the angle between the bar and the horizontal guide.',
    ],
    equation: 'x = a cos q        y = b sin q',
    after: [
      'In a full turn x runs between −a and +a, and y runs between −b and +b. The path is an ellipse 2a wide and 2b tall. When neither a nor b is zero, every point on it satisfies (x/a)² + (y/b)² = 1.',
      'At 0° slider A is as far right as it goes and slider B is at the crossing. At 90° slider A is at the crossing and slider B is at the top. From 90° to 180° slider A is left of the crossing and x is negative. The bar then makes 180° − q with the horizontal guide.',
      'Put the dot at the middle of the bar and a equals b: the path is a circle as wide as the bar is long. Put the dot on the pin of a slider and it moves in a straight line with that slider.',
    ],
    caption: `Here a = ${ct.toV} mm, b = ${ct.toH} mm and q = ${ct.deg}°. The dot is ${f(T.x, 1)} mm across and ${f(T.y, 1)} mm up. Its dashed path is ${f(T.width, 0)} mm wide and ${f(T.height, 0)} mm tall.`,
    slip: 'It is easy to swap the two distances. The distance to the slider on the vertical guide sets the width, not the height.',
    ask: ['Before you look: where must the dot sit for the path to be a circle?', 'At the middle of the bar. Then the two distances are equal, and the circle is as wide as the bar is long.'] },
  { id: 'yoke', title: 'Scotch yoke',
    gist: 'The yoke copies only the sideways part of the motion of the pin, so its stroke is twice the crank length.',
    body: [
      'A crank of length r turns about a fixed bearing O. The sliding piece on its pin Q fits in a straight slot in the yoke. The slot is at right angles to the line of travel. The yoke itself can only slide along its guide.',
      'The pin, with its sliding piece, is free to move up and down the slot, so that part of its motion is not passed on. Only the sideways part moves the yoke.',
      'Measure the crank angle q anticlockwise from the line of travel. X is the position of the yoke from the middle of its travel. h is the position of the pin along the slot.',
    ],
    equation: 'X = r cos q        h = r sin q        stroke = 2r',
    after: [
      `Equal steps of the crank do not give equal steps of the yoke. With this crank, turning from 0° to 30° moves the yoke ${f(Y.step0to30, 1)} mm. Turning from 60° to 90° moves it ${f(Y.step60to90, 1)} mm.`,
    ],
    caption: `Here r = ${cy.r} mm and q = ${cy.deg}°. The yoke is ${f(Y.X, 1)} mm right of the middle and the pin is ${f(Y.h, 1)} mm up the slot. The small block on the pin is the sliding piece. The stroke is ${f(Y.stroke, 0)} mm.`,
    slip: 'The stroke is not the crank length. The yoke goes r to one side and r to the other, so it travels 2r.',
    ask: ['Before you look: where is the yoke when the crank points straight up?', Y.mid === 'middle' ? 'At the middle of its travel, because cos 90° is zero. The pin is then at its highest point in the slot.' : ''] },
  { id: 'oldham', title: 'Oldham coupling',
    gist: 'The middle disc slides on both hubs, so two shafts that are set apart turn through the same angle.',
    body: [
      'Two parallel shafts are set apart by an offset e. Each shaft carries a hub. Between the hubs sits a middle disc with a slot on each face, a quarter turn apart. Each hub has a tongue that fits one slot.',
      'The disc can slide along each tongue but cannot turn on it. So the disc turns with the input hub, and the output hub turns with the disc. In this ideal model both shafts turn through the same angle q in every position.',
      'Seen along the shafts, the two slot lines cross at the disc centre C. Measure s from the input shaft A along the input slot, and t from the output shaft B along the output slot. At 0° the input slot points straight at the output shaft.',
      'A minus sign on s or t means that the disc centre is on the other side of that shaft along its slot.',
    ],
    equation: 's = e cos q        t = e sin q        s² + t² = e²',
    after: [
      'The last relation says that the triangle A, C, B has a right angle at C whenever C is not on a shaft axis. A point that keeps a right angle over a fixed line moves on a circle with that line as its diameter. So in this model the disc centre moves on a circle as wide as the offset.',
      O.half === 'same' && O.turns === '2' ? 'After half a turn of the shafts the disc centre is back where it started. It goes round its circle twice in each turn of the shafts.' : '',
      O.zero === 'fixed' ? 'With no offset, s and t are both zero. The disc centre stays on the shaft axis and nothing slides.' : '',
    ],
    caption: `Here e = ${co.e} mm and q = ${co.deg}°. The disc centre is ${f(O.s, 1)} mm from A along the input slot and ${f(O.t, 1)} mm from B along the output slot. The dashed circle is ${f(O.circle, 0)} mm across.`,
    slip: 'The sliding disc does not make the output shaft lag or run ahead. In this ideal model both shafts turn through the same angle.',
    ask: ['Before you look: the shafts make one full turn. How many times does the disc centre go round its circle?', O.turns === '2' ? 'Twice. The centre is back at its starting point after only half a turn.' : ''] },
];

export const limits = 'The parts are ideal and rigid, and they slide without friction or play. The model gives positions only: no speeds, forces or wear. The sizes are teaching values, not the sizes of real machines.';

export const recap = {
  ideas: [
    'Two sliding joints and two turning joints can trace a curve, turn rotation into travel to and fro, or pass rotation between shafts that are set apart.',
    'Elliptical trammel: the distance from the dot to the slider on the vertical guide sets half the width of the path. The distance to the other slider sets half the height.',
    'Scotch yoke: the yoke follows only the sideways part of the pin, so the stroke is twice the crank length.',
    'Oldham coupling: both shafts turn through the same angle while the middle disc slides on both hubs.',
  ],
  table: [
    ['Elliptical trammel', 'x = a cos q, y = b sin q. Path 2a wide and 2b tall.', 'a = b gives a circle. a = 0 or b = 0 gives a straight line.'],
    ['Scotch yoke', 'X = r cos q, h = r sin q. Stroke 2r.', 'Ends of travel at 0° and 180°. Middle of travel at 90° and 270°.'],
    ['Oldham coupling', 's = e cos q, t = e sin q. Circle of the disc centre e across.', 'The centre goes round twice in each turn. Nothing slides when e = 0.'],
  ],
  recall: [
    { objective: 'LO1', prompt: 'Where must the dot sit for a trammel to draw a circle?', answer: 'At the middle of the bar. The two distances are then equal, and the circle is as wide as the bar is long.' },
    { objective: 'LO2', prompt: 'Why is the stroke of a Scotch yoke twice the crank length?', answer: 'The yoke copies the sideways position of the pin, r cos q. That runs from r on one side to r on the other.' },
    { objective: 'LO2', prompt: 'Does an Oldham coupling change how far the output shaft turns?', answer: 'No. In this ideal model both shafts turn through the same angle. Only the middle disc slides.' },
  ],
  glossary: [
    ['Path (locus)', 'The line or curve that a moving point traces.'],
    ['Ellipse', 'A closed oval curve with a width and a height. A circle is the ellipse whose width and height are equal.'],
    ['Stroke', 'The travel of a sliding part between its two ends.'],
    ['Offset', 'The distance between two parallel shaft axes.'],
  ],
  // Every other section of the next topic is still a draft notice, so the link goes to the one section that exists.
  next: { to: '/lab/M07/experiment', label: 'Next topic: Special linkages (experiment)' },
  transfer: [`A marking tool must draw an oval ${cr.width} mm wide and ${cr.height} mm tall. Which of the three machines would you use, and what would you set?`, `The elliptical trammel. Put the dot ${f(oval.toV, 0)} mm from the slider on the vertical guide and ${f(oval.toH, 0)} mm from the slider on the horizontal guide: half the width and half the height.`],
} as const;
