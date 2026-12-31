// C03 reading content: Overview, Concepts and Recap, with the words of draft/content.md. Numbers come from the model through view.ts and
// content.ts and are checked against draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { at, CASES, face, once, primeOf } from './content';
import { fig, lineText, mm, peaksOf, plain, pointAt, START } from './view';

const pre = START, roller = pre.rollerMm, prime = primeOf(pre), p30 = pointAt(pre, 30), at60 = at(pre, 60), peaks = peaksOf(pre);
const flat = { ...pre, tip: 'flat-face' as const }, deg = (x: number) => plain(x, 1) + '°';
const riseEnd = pre.riseDeg, returnStart = riseEnd + pre.topDeg, returnEnd = returnStart + pre.returnDeg;
const inside = fig(mm(p30.pitchRadius - p30.profileRadius), 2);

/** The words for each figure: a caption where the drawing has one, and the text that a screen reader hears. */
export const FIGURES = {
  overview: { title: 'The cam, its follower and the displacement diagram', caption: `The follower rises ${pre.liftMm} mm, waits, comes back and waits. This is the cam that does it for a roller of ${roller} mm.`,
    text: 'A cam with a roller resting on top of it, next to a graph of the follower’s height that climbs, stays level, falls and stays level.' },
  'held-cam': { title: 'The follower carried round a still cam', caption: 'Four follower positions, 90° apart, and an arrow showing the clockwise direction.',
    text: 'One cam outline with the follower drawn at four places round it.' },
  stations: { title: 'Twelve station lines and the pitch curve', caption: 'Twelve station lines, numbered every 30°, with the twelve points and the smooth curve through them.',
    text: 'A clock face of twelve lines with one point on each, joined into a closed curve that bulges where the follower is high.' },
  'offset-step': { title: 'Stepping off with an offset follower', caption: 'The offset circle, the prime circle, one tangent line at a station, the meeting point with the prime circle and the step of s beyond it.',
    text: 'A small circle, a larger circle and a line touching the small one, with a short step marked outward along the line.' },
  'three-cams': { title: 'One motion, three tips, three cams', caption: 'The three cams for one motion, side by side, each with its follower.',
    text: 'Three cam outlines: the pointed tip follows the outer curve; the roller cam lies inside it; the flat face cam touches lines along its top.' },
  pressure: { title: 'The pressure angle', caption: `The preset cam at ${fig(peaks.riseAt, 0)}°, with the line of the push, the line of travel and the angle between them.`,
    text: 'A roller on a cam, two lines through the touching point, and the small angle between them.' },
  'flat-face': { title: 'Where a flat face touches', caption: 'The face touching the cam at 60° (to the right) and at 225° (to the left); beside them a looped outline marked “cannot be followed”.',
    text: 'A flat plate on a cam, touching it right of centre in one picture and left of centre in the other; a third picture shows a cam edge crossing over itself.' },
  'stations-empty': { title: 'The circles and the station lines', caption: 'Base circle, prime circle, twelve station lines stepped clockwise from the start line.',
    text: `A base circle of radius ${CASES.preset.baseMm} mm and a prime circle of radius ${prime} mm about the cam centre, with twelve station lines every 30°, numbered clockwise from the start line, which points straight up.` },
  'stations-open': { title: 'Three station points are missing', caption: 'The stations at 60°, 210° and 270° are left empty.',
    text: 'A part-built pitch curve: the start line, the base and prime circles, twelve station lines numbered clockwise, nine placed points.' },
  'four-curves': { title: 'Four curves, one motion', caption: 'Four curves drawn round one centre, labelled A to D, each in its own line style.',
    text: 'Four closed curves round one centre, labelled A to D; A is outermost, D a plain circle.' },
  stage: { title: 'The cam turns with its follower', caption: 'Base circle, prime circle, pitch curve and cam, each in its own line style.',
    text: 'The cam turns with its follower above it. The base circle, the prime circle, the pitch curve and the cam outline are drawn round the cam centre, each in its own line style, with the small offset circle when the follower’s line misses the centre. A part of the cam that cannot be followed is dotted and labelled. A table gives, every 30°, the displacement, the distance of the trace point from the centre, the pressure angle and the cam point.' },
} as const;
export type FigureKey = keyof typeof FIGURES;

/** What a student can do at the end, in plain words. */
export const GOALS = [
  'Draw the pitch curve of a follower that moves in a straight line, with its line through the cam centre or to one side.',
  'Get the cam from the pitch curve for a knife edge, a roller and a flat face.',
  'Find the pressure angle, say where it is largest, and what moving the follower’s line does to it.',
  'For a flat face, find how wide it must be and whether it can follow the cam at all.',
] as const;

const moved = (offsetMm: number) => peaksOf({ ...pre, offsetMm });

const concepts = once((): LessonData['concepts'] => [
  { id: 'inversion', title: 'Hold the cam, carry the follower', gist: 'To find the cam, stop it and take the follower round it the other way.', figure: 'held-cam',
    body: ['Turning the cam anticlockwise under a fixed follower gives the same motion as keeping the cam still and carrying the follower round it clockwise. Every position of the follower is then drawn on one still cam. Each of these positions is called a station.'],
    check: { task: 'The cam turns anticlockwise. Which way round do the stations go on the drawing?', options: ['Clockwise.', 'Anticlockwise.', 'It does not matter.'], answer: 0,
      replies: ['Right. The follower is carried against the turning.', 'That is the way the cam turns. On the held cam the follower goes the other way.', 'It does. The other way round draws the mirror image of the cam.'] } },
  { id: 'pitch-curve', title: 'The pitch curve, in line', gist: 'Step off the displacement along lines from the centre.', figure: 'stations',
    body: [`Draw station lines every 30°, clockwise from the start line. On each one the roller’s centre (the trace point) is at distance Rp + s from the cam centre. For this motion that is ${prime} mm while the follower waits at the bottom and ${prime + pre.liftMm} mm while it waits at the top. Join the twelve points: that curve is the pitch curve.`],
    check: { task: `At 60° the displacement is ${plain(at60.s)} mm. How far from the centre is the point?`, options: [`${plain(at60.trace)} mm.`, `${prime} mm.`, `${plain(at60.s)} mm.`], answer: 0,
      replies: [`Right: ${prime} mm of prime circle and ${plain(at60.s)} mm of lift.`, 'That is the prime circle. Add the displacement.', 'That is only the lift. It is measured from the prime circle.'] } },
  { id: 'offset', title: 'The pitch curve, offset', gist: 'The follower’s line touches a small circle. Step off along that line, not along the radius.', figure: 'offset-step',
    body: ['When the follower’s line misses the centre by e, it always touches a circle of radius e about the centre, the offset circle. At each station draw the line that touches the offset circle. Find where it meets the prime circle. From there, step the displacement s further out along the same line. The distance d from the touching point of the offset circle to the prime circle is √(Rp² − e²).'],
    check: { task: 'With an offset follower, is each step along the radius of the cam?', options: ['No.', 'Yes.'], answer: 0,
      replies: ['Right. It is along the follower’s line, which touches the offset circle.', 'A radius goes through the centre. The follower’s line misses it.'] } },
  { id: 'cam', title: 'From pitch curve to cam', gist: 'The tip of the follower decides the cam.', figure: 'three-cams',
    body: ['Knife edge: the tip is the trace point, so the cam is the pitch curve itself.',
      'Roller: draw a roller circle at every point of the pitch curve. The cam is the curve that touches them all from inside. It touches each circle along the line at right angles to the pitch curve, so it is not the pitch curve moved straight in toward the centre.',
      'Flat face: draw the face at every station. The cam is the curve that touches every face line.',
      'The roller’s touching point is one roller radius from the trace point, along the pitch curve’s inward normal (the normal is the line at right angles to the curve there; inward means toward the cam). For a follower on a straight line, the normal at the trace point passes through a point that is s′ to the side of the cam centre, on the line through the centre at right angles to the follower’s line.'],
    example: `A knife edge on a base circle of ${prime} mm and a roller of ${roller} mm on a base circle of ${pre.baseMm} mm share one pitch curve. At 30° on the preset, the cam is ${inside} mm inside the roller’s centre, measured from the cam centre, not ${roller} mm.`,
    check: { task: `Is the roller cam ${roller} mm inside the pitch curve measured along the radius?`, options: ['No.', 'Yes.'], answer: 0,
      replies: [`Right. It is ${roller} mm away along the normal, which differs from the radius on the rise and return.`, 'Only where the pitch curve is a circle about the centre, in the waits.'] } },
  { id: 'pressure-angle', title: 'The pressure angle', gist: 'The angle between the cam’s push and the way the follower can move.', figure: 'pressure',
    body: ['The cam pushes the follower along the line at right angles to the cam where they touch. The pressure angle φ is the angle between that push and the follower’s line of travel. The larger it is, the more the cam pushes the follower sideways.',
      'Moving the line to the right lowers the angle on the rise and raises it on the return. Past a point, more offset stops helping the rise, because the push leans even while the follower waits.',
      'The angle is counted positive when the push leans to the left. A flat face set at right angles to its line has a pressure angle of zero everywhere.'],
    equations: ['tan φ = (s′ − e)/(d + s)', 'in line: tan φ = s′/(Rp + s)'],
    example: `On the preset the angle reaches ${fig(peaks.rise, 1)}° on the rise and ${fig(peaks.fall, 1)}° on the return. With the follower’s line ${lineText(5)} they are ${fig(moved(5).rise, 1)}° and ${fig(moved(5).fall, 1)}°.`,
    check: { task: 'On the preset, which stroke has the larger pressure angle?', options: ['The return.', 'The rise.', 'They are equal.'], answer: peaks.fall > peaks.rise ? 0 : 1,
      replies: ['Right. The return takes a smaller cam angle, so the slope s′ is larger.', `The rise is slower, over ${deg(pre.riseDeg)}, so its slope is smaller.`, 'They have the same lift but different cam angles.'] } },
  { id: 'flat-face', title: 'The flat face', gist: 'A flat face touches the cam to one side of its centre line.', figure: 'flat-face',
    body: ['The touching point is s′, the slope of the displacement diagram, to the side of the cam centre. Measured from the follower’s line it is s′ − e to the side; when the line passes through the cam centre (e = 0) that is just s′. On the rise it touches on one side and on the return on the other, so the face must be wide enough for both.',
      'The cam outline at the touching point has radius ρ = Rb + s + s″. If the base circle is too small, ρ becomes negative, the curve the face needs turns back on itself, and no flat face can follow it.'],
    equations: ['width = largest s′ − most negative s′', 'ρ = Rb + s + s″'],
    example: `On the preset with a flat face, the touching point reaches ${fig(face(flat).right, 2)} mm to the right and ${fig(face(flat).left, 2)} mm to the left.`,
    check: { task: 'Does moving the follower’s stem sideways change a flat face cam?', options: ['No.', 'Yes.'], answer: 0,
      replies: ['Right. The face line is the same, so the cam is the same. Only the stem’s place on the face changes.', 'The face touches the same points on the cam wherever its stem is.'] } },
  { id: 'limits', title: 'What this lab leaves out', gist: 'This is the shape of a perfect cam for a perfect follower that always touches it.',
    body: ['Nothing here shows forces, springs, wear or how the cam is cut.'] },
]);
const recap = once((): LessonData['recap'] => ({
  ideas: [
    'Hold the cam still; carry the follower round clockwise; stations every 30°.',
    'The motion fixes the pitch curve. The follower’s tip fixes the cam. And some motions cannot be followed at all by some followers.',
  ],
  formulas: [
    ['Pitch curve, in line', 'Rp + s along each station line', `stations every 30°, clockwise; on this preset from ${prime} to ${prime + pre.liftMm} mm`],
    ['Pitch curve, offset', 'd = √(Rp² − e²), then s', 'along the line touching the offset circle'],
    ['Knife edge cam', 'the pitch curve', 'base circle = prime circle'],
    ['Roller cam', 'the curve touching every roller circle, along the normal', `not ${roller} mm straight in: for the preset at 30°, ${inside} mm`],
    ['Flat face cam', 'the curve touching every face line', 'one face line at every station'],
    ['Pressure angle', 'tan φ = (s′ − e)/(d + s); in line tan φ = s′/(Rp + s)', 'flat face: 0'],
    ['Flat face width', 'at least largest s′ − most negative s′', 'it touches s′ − e from the follower’s line'],
    ['Flat face can follow', 'Rb + s + s″ above zero', 'all the way round'],
  ],
  mistakes: [
    { wrong: 'The roller cam is the pitch curve moved in along the radius.', right: 'The roller cam is not the pitch curve moved in along the radius: it is one roller radius away along the normal.' },
    { wrong: 'On the held cam the stations go the way the cam turns.', right: 'On the held cam the stations go against the turning.' },
    { wrong: 'The pressure angle belongs to the cam alone.', right: 'The pressure angle depends on the follower’s line, not on the cam alone.' },
    { wrong: 'A flat face always touches on its centre line.', right: 'A flat face does not always touch on its centre line.' },
    { wrong: 'Moving the follower’s line is always an improvement.', right: 'Moving the follower’s line helps one stroke and hurts the other.' },
    { wrong: 'Every motion can be cut as a cam for every follower.', right: 'Not every motion can be cut as a cam for every follower.' },
    { wrong: 'With an offset, step along a radius.', right: 'With an offset, step along the follower’s line, not along a radius.' },
  ],
  limits: 'Perfect parts, always in contact; one direction of rotation; no forces, springs or wear. Next: Oscillating roller cam and Cam design constraints.',
  recall: [
    { objective: 'LO1', prompt: 'On the held cam, how do you find the pitch curve of a follower whose line misses the centre by e?', answer: 'Carry the follower round clockwise. At each station, draw the line touching the circle of radius e, and step s out along it from the prime circle.' },
    { objective: 'LO2', prompt: 'Where does a roller touch its cam?', answer: 'One roller radius from the trace point, along the normal to the pitch curve, toward the cam.' },
    { objective: 'LO3', prompt: 'What does moving the follower’s line to the right do to the pressure angle?', answer: 'It lowers it on the rise and raises it on the return.' },
    { objective: 'LO4', prompt: 'When can a flat face not follow its cam?', answer: 'When Rb + s + s″ goes below zero anywhere: the curve it needs turns back on itself.' },
  ],
}));

export const lesson: LessonData = {
  topicId: 'C03',
  overview: {
    question: 'The follower must rise, wait, come back and wait. What shape of cam does that, and why does the same motion need three different cams for a knife edge, a roller and a flat face?',
    paragraphs: ['A cam that lifts a pusher on a packaging line is cut from a drawing of its outline. The motion decides most of that drawing. The tip of the follower decides the rest.'],
    guess: `This follower rises over ${deg(pre.riseDeg)} of cam turn and comes back over ${deg(pre.returnDeg)}. Which stroke will push the follower further sideways?`,
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'overview', figureTitle: FIGURES.overview.title,
    prior: [
      { to: '/lab/C01/concepts', label: 'Cam and follower basics', text: 'You met the base circle, the prime circle and the pitch curve.' },
      { to: '/lab/C02/concepts', label: 'Follower motion laws', text: 'You chose how the follower should move. Here you find the cam that makes it move that way.' },
    ],
  },
  scope: 'The follower moves up and down on a straight line. The cam turns anticlockwise. The parts are perfect and always touch. Nothing here shows forces, springs, wear or how the cam is cut. A follower that swings on an arm is in Oscillating roller cam. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Cam angle, from the start of the rise', 'degrees or rad'], ['h', 'Lift: how far the follower travels', 'mm'], ['s', 'Displacement above the lowest position', 'mm'],
    ['s′', 'Slope of the displacement: change of s per radian of cam turn', 'mm/rad'], ['s″', 'Change of s′ per radian', 'mm/rad²'], ['Rb', 'Radius of the base circle', 'mm'], ['Rr', 'Radius of the roller', 'mm'],
    ['Rp', 'Radius of the prime circle: Rb + Rr for a roller, Rb for a knife edge', 'mm'], ['e', 'How far the follower’s line is from the cam centre, positive to the right', 'mm'],
    ['d', 'Height of the trace point at zero lift: √(Rp² − e²)', 'mm'], ['φ', 'Pressure angle', 'degrees'], ['ρ', 'For a flat face, the radius of the cam outline at the touching point', 'mm'],
  ],
  get concepts() { return concepts(); },
  get recap() { return recap(); },
};

/** Plain word first, then the term. */
export const GLOSSARY: readonly (readonly [string, string])[] = [
  ['wait', 'dwell'], ['path of the follower’s point on the still cam', 'pitch curve'], ['circle through the lowest point of the pitch curve', 'prime circle'], ['angle of the push', 'pressure angle'], ['how far the line misses the centre', 'offset'],
];

export const FIGURE_ANGLES = { rise: peaks.riseAt, riseEnd, returnStart, returnEnd } as const;
