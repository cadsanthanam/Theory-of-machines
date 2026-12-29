// C04 reading content: Overview, Concepts and Recap, with the words of draft/content.md. Numbers come from the model through view.ts and
// content.ts and are checked against draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { at, once, RETURNS, solution, thirty } from './content';
import { fig, peaksOf, plain, pointAt, reversed, START } from './view';

const pre = START, P = solution(pre), prime = P.prime, peaks = peaksOf(pre);
const deg = (x: number) => plain(x, 1) + '°', d1 = (x: number) => fig(x, 1) + '°', d2 = (x: number) => fig(x, 2) + '°', m2 = (x: number) => fig(x, 2) + ' mm';
const full = at(pre, pre.riseDeg), tightCam = P.tightCam, limit = 25;
// Four more cams, which only the figure of the return angles and the Concepts page ask about.
const returns = once(() => RETURNS.map((returnDeg) => peaksOf({ ...pre, returnDeg }).fall));

/** The words for each figure: a caption where the drawing has one, and the text that a screen reader hears. */
export const FIGURES = {
  overview: { title: 'The arm, the cam and the swing diagram', caption: `The arm swings up ${pre.swingDeg}°, waits, swings back and waits. This is the cam that does it.`,
    text: 'An arm pivoted on the left with a roller at its end resting on a cam, next to a graph of the arm’s angle that climbs, stays level, falls and stays level.' },
  triangle: { title: 'Cam centre, pivot and roller’s centre', caption: 'The layout with the triangle of cam centre, pivot and roller’s centre marked.',
    text: 'A triangle with corners at the cam centre, the pivot on the left and the roller’s centre above, with a right angle at the roller.' },
  arc: { title: 'The arc and the distance', caption: 'The path of the roller’s centre and its change of distance from the cam centre, side by side.',
    text: 'A curved path of the roller’s centre, with its length along the path and its change of distance from the centre marked.' },
  'pivot-stations': { title: 'Three pivot stations', caption: 'Three pivot stations on the pivot circle, each with its arc and its turned arm.',
    text: 'A large circle of pivot positions and three arms reaching in toward the cam.' },
  cam: { title: 'The cam inside the roller circles', caption: 'The cam inside the roller circles, and a looped stretch marked “cannot be followed”.',
    text: 'A cam outline touching a ring of small circles; a second drawing shows an outline that crosses itself.' },
  pressure: { title: 'The pressure angle of a swinging roller', caption: `The push, the arm and the angle at a cam angle of ${fig(peaks.riseAt, 0)}°.`,
    text: 'A roller touching a cam, the line at right angles to the arm and the line of the push, with the angle between them.' },
  'return-bars': { title: 'Largest pressure angle against return angle', caption: `Returns of ${RETURNS.map((x) => x + '°').join(', ')}.`,
    get text() { return `Three bars falling from ${d1(returns()[0]!)} to ${d1(returns()[2]!)}.`; } },
  layout: { title: 'The layout at the start', caption: `Cam centre, pivot circle of ${pre.pivotMm} mm, prime circle of ${fig(prime, 0)} mm and the arm.`,
    text: `The cam centre with the pivot ${pre.pivotMm} mm to its left on the pivot circle, the prime circle of ${fig(prime, 0)} mm round the cam centre, and the ${pre.armMm} mm arm reaching from the pivot to the roller’s centre, which sits on the prime circle above the line of centres.` },
  'stations-open': { title: 'Two station points are missing', caption: 'The stations at 60° and 240° are left empty.',
    text: 'A part-built pitch curve with the start line, the pivot circle, twelve pivot stations and ten placed points.' },
  stage: { title: 'The arm moves as the cam turns', caption: 'Base circle, prime circle, pitch curve, cam and pivot circle, each in its own line style.',
    text: 'An arm pivoted to the left of the cam, with its roller resting on the cam, swings as the cam turns, beside a graph of the swing against the cam angle with a dot that moves with the cam. The base circle, prime circle, pitch curve and cam outline are drawn round the cam centre, each in its own line style, with the pivot’s circle dotted. A part of a cam that cannot be followed is dotted and labelled. A table gives, every 30°, the swing, the arm’s angle, the roller centre’s distance, the pressure angle and the cam point.' },
} as const;
export type FigureKey = keyof typeof FIGURES;

/** What a student can do at the end, in plain words. */
export const GOALS = [
  'Find where the arm starts, where the roller’s centre is after a given swing, how far it has travelled, and how fast the arm moves at a given cam speed.',
  'Build the pitch curve by carrying the pivot round, get the roller cam, and say whether the roller can follow it.',
  'Find the pressure angle of a swinging roller and compare the two directions of turning.',
  'Choose a swing or a stroke angle that meets a stated arc travel and pressure angle limit.',
] as const;

const dwellTop = pointAt(pre, pre.riseDeg + pre.topDeg / 2).pressureAngle * (180 / Math.PI);

const concepts = once((): LessonData['concepts'] => {
  const other = peaksOf(reversed(pre)), falls = returns(), shortest = RETURNS[falls.findIndex((x) => x <= limit)]!;
  return [
  { id: 'pivot', title: 'A follower on a pivot', gist: 'The arm turns about a pivot; the cam’s shape makes it swing up and back.', figure: 'triangle',
    body: ['The pivot is a distance c from the cam centre and the arm is L long. When the follower is at its lowest, the roller’s centre is on the prime circle. The arm then points ψ₀ above the line of centres.',
      `On the preset, ${fig(prime, 0)}, ${pre.armMm} and ${pre.pivotMm} mm make a right triangle, so the arm starts square to the line from the cam centre to the roller’s centre.`],
    equations: ['cos ψ₀ = (c² + L² − Rp²)/(2cL)'],
    check: { task: 'Is the arm horizontal at the start?', options: ['No.', 'Yes.'], answer: 0, replies: [`Right. It is ${d1(P.psi0)} above the line of centres.`, 'The roller sits above the line of centres, so the arm points upward.'] } },
  { id: 'arc', title: 'The swing, the arc and the distance', gist: 'The roller’s centre moves on an arc about the pivot.', figure: 'arc',
    body: ['The swing follows the same laws as a sliding follower, measured in degrees. The roller’s centre travels along an arc of length L × swing (swing in radians). Its distance from the cam centre grows a little less than the distance it travels.',
      'The swing is the program of Follower motion laws with the lift replaced by the full swing: the shape of the motion is the same.'],
    example: `On the preset the full swing of ${pre.swingDeg}° moves it ${m2(P.arc)} along its arc and ${m2(P.gain)} further from the cam centre.`,
    check: { task: `After the full ${pre.swingDeg}° swing, how far has the roller’s centre travelled?`, options: [`${fig(full.arc, 1)} mm.`, `${pre.swingDeg} mm.`, `${fig(full.r, 1)} mm.`], answer: 0,
      replies: [`Right: ${pre.armMm} mm × ${pre.swingDeg}° in radians.`, `${pre.swingDeg} is the swing in degrees, not a length.`, 'That is its distance from the cam centre at full swing.'] } },
  { id: 'inversion', title: 'Hold the cam, carry the pivot', gist: 'Stop the cam and take the pivot round it the other way.', figure: 'pivot-stations',
    body: ['The pivot moves on a circle of radius c about the cam centre, against the turning. At each station, strike the arm’s arc from the pivot and turn the arm up by that station’s swing. The end of the arm is a point of the pitch curve.'],
    check: { task: 'Which way round do the pivot stations go?', options: ['Against the cam’s turning.', 'With the cam’s turning.'], answer: 0, replies: ['Right.', 'That would be the cam moving, not the pivot.'] } },
  { id: 'cam', title: 'From pitch curve to cam', gist: 'The cam touches every roller circle from inside.', figure: 'cam',
    body: ['Draw a roller circle at every point of the pitch curve. The cam is the curve that touches them all from inside, along the line at right angles to the pitch curve. Where the pitch curve bends round more tightly than the roller, the cam would have to turn back on itself, and the roller cannot follow it.'],
    example: `On the preset the tightest convex bend of the pitch curve has radius ${m2(P.tight)}, so the cam’s there is ${m2(tightCam)}.`,
    check: { task: `Is the cam ${pre.rollerMm} mm inside the pitch curve measured along the radius?`, options: ['No.', 'Yes.'], answer: 0,
      replies: ['Right. It is measured along the line at right angles to the pitch curve.', 'Only where the pitch curve is a circle about the centre.'] } },
  { id: 'pressure-angle', title: 'The pressure angle of a swinging roller', gist: 'It is the angle between the push and the way the roller’s centre can move.', figure: 'pressure',
    body: ['The roller’s centre can only move at right angles to the arm. The pressure angle φ is the angle between that direction and the push of the cam.',
      `While the follower waits the arm does not move, yet the push still leans unless the arm is square to the line from the cam centre to the roller’s centre: ${d1(dwellTop)} on the top wait here.`],
    equations: ['cam anticlockwise: tan φ = (L − c cos ψ − Lλ′)/(c sin ψ)', 'cam clockwise: tan φ = (L − c cos ψ + Lλ′)/(c sin ψ)'],
    example: `On the preset rise the largest is ${d1(peaks.rise)}, on the quicker return ${d1(peaks.fall)}. Turn the cam the other way and they become ${d1(other.rise)} and ${d1(other.fall)}.`,
    check: { task: 'Does the direction of turning change the angle during a wait?', options: ['No.', 'Yes.'], answer: 0,
      replies: ['Right: with the arm still, only its position matters.', 'The direction only changes the sign of the Lλ′ term, which is zero in a wait.'] } },
  { id: 'setting-out', title: 'Setting out a swing to a limit', gist: 'A slower stroke or a smaller swing lowers the pressure angle.', figure: 'return-bars',
    body: ['A larger swing or a quicker stroke makes the arm swing faster, which leans the push further. To keep the angle under a limit, try a longer stroke angle or a smaller swing and check the largest value.'],
    example: `On the preset, a return of ${RETURNS[0]}° gives ${d1(falls[0]!)}, ${RETURNS[1]}° gives ${d1(falls[1]!)} and ${RETURNS[2]}° gives ${d1(falls[2]!)}.`,
    check: { task: `Which return angle is the shortest that keeps the angle at or below ${limit}°?`, options: [`${RETURNS[1]}°.`, `${RETURNS[0]}°.`, `${RETURNS[2]}°.`], answer: shortest === RETURNS[1] ? 0 : 1,
      replies: [`Right: ${d1(falls[1]!)}.`, `${RETURNS[0]}° gives ${d1(falls[0]!)}, above the limit.`, `It meets the limit, but ${RETURNS[1]}° already does.`] } },
  { id: 'limits', title: 'What this lab leaves out', gist: 'This is the shape and motion of perfect parts that always touch.',
    body: ['Nothing here shows forces, springs, wear, whether the arm itself clears the cam, or how the cam is cut.'] },
];
});
const recap = once((): LessonData['recap'] => ({
  ideas: ['Hold the cam; carry the pivot round against the turning; strike the arm’s arc; turn the arm up by the swing.',
    'A swinging follower needs its own cam, and its own choice of which way the cam turns.'],
  formulas: [
    ['Starting direction', 'cos ψ₀ = (c² + L² − Rp²)/(2cL)', `on this preset ${d2(P.psi0)}`],
    ['Arc travel', 'arc = L × swing', 'swing in radians'],
    ['Distance from the cam centre', 'r² = c² + L² − 2cL cos ψ', 'ψ = ψ₀ + λ'],
    ['Roller cam', 'the curve touching every roller circle from inside, along the normal', 'only where the pitch curve’s convex radius is larger than the roller'],
    ['Pressure angle', 'tan φ = (L − c cos ψ ∓ Lλ′)/(c sin ψ)', 'minus for an anticlockwise cam, plus for clockwise'],
    ['Setting out', 'a slower stroke or a smaller swing', 'check the largest value of each stroke'],
  ],
  mistakes: [
    { wrong: 'A swinging follower is a sliding follower with a hinge.', right: 'A swinging follower is not a sliding follower with a hinge: its cam is different.' },
    { wrong: 'The roller’s centre moves along a radius.', right: 'The roller’s centre moves on an arc, not along a radius.' },
    { wrong: 'The pressure angle is measured from the arm.', right: 'The pressure angle is measured from the line at right angles to the arm, not from the arm.' },
    { wrong: 'The direction of turning does not matter.', right: 'The direction of turning matters.' },
    { wrong: 'In a wait the pressure angle is always zero.', right: 'In a wait the pressure angle need not be zero.' },
    { wrong: 'The roller cam is the pitch curve moved in along the radius.', right: 'The roller cam is not the pitch curve moved in along the radius.' },
    { wrong: 'Every swing can be cut as a cam for every roller.', right: 'Not every swing can be cut as a cam for every roller.' },
  ],
  limits: 'Perfect parts, always in contact; the arm’s own shape is not checked against the cam; no forces, springs or wear. Next: Cam design constraints.',
  recall: [
    { objective: 'LO1', prompt: 'How do you find the arm’s starting direction?', answer: 'From the triangle of cam centre, pivot and roller’s centre, with the roller on the prime circle: cos ψ₀ = (c² + L² − Rp²)/(2cL).' },
    { objective: 'LO2', prompt: 'On the held cam, what moves, and which way?', answer: 'The pivot goes round its circle against the cam’s turning, and at each station the arm is turned up by the swing.' },
    { objective: 'LO3', prompt: 'From what line is the pressure angle of a swinging roller measured?', answer: 'From the line at right angles to the arm, which is the way the roller’s centre can move.' },
    { objective: 'LO4', prompt: 'Name two changes that lower the pressure angle of a stroke.', answer: 'A longer stroke angle, or a smaller swing.' },
  ],
}));

export const lesson: LessonData = {
  topicId: 'C04',
  overview: {
    question: 'The follower now swings on a pivot. Is the cam the same shape, and does it matter which way the cam turns?',
    paragraphs: ['A swinging arm on a cam rocks a gripper, a valve lever or a feeder finger through a set angle and back.'],
    guess: 'This cam raises the arm slowly and lets it back more quickly. Which direction of turning will give the smaller pressure angle on the return?',
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'overview', figureTitle: FIGURES.overview.title,
    prior: [
      { to: '/lab/C01/concepts', label: 'Cam and follower basics', text: 'You met the base circle, the prime circle and the pitch curve.' },
      { to: '/lab/C02/concepts', label: 'Follower motion laws', text: 'You chose how a follower moves. Here the follower swings on a pivot instead of sliding.' },
    ],
  },
  scope: 'The arm turns about a fixed pivot; its roller rests on the cam. The parts are perfect and always touch. Nothing here shows forces, springs or wear, or whether the arm itself clears the cam. The line from the cam centre to the pivot is called the line of centres. Every formula in this topic is for the layout drawn here: the pivot to the left of the cam centre, the roller above the line of centres, and the arm turning anticlockwise as it lifts. With the pivot on the other side, or the roller below that line, the signs change. Draft content, faculty review pending.',
  symbols: [
    ['θ', 'Cam angle from the start of the rise', 'degrees'], ['c', 'Distance from the cam centre to the pivot', 'mm'], ['L', 'Arm length, pivot to roller centre', 'mm'], ['Rb', 'Base circle radius', 'mm'], ['Rr', 'Roller radius', 'mm'],
    ['Rp', 'Prime circle radius, Rb + Rr', 'mm'], ['ψ₀', 'Arm’s angle above the line of centres at the start', 'degrees'], ['λ', 'Swing from the start', 'degrees'], ['Λ', 'Full swing', 'degrees'],
    ['λ′', 'Swing per radian of cam turn', 'rad/rad'], ['ψ', 'Arm’s angle now, ψ₀ + λ', 'degrees'], ['r', 'Distance of the roller’s centre from the cam centre', 'mm'], ['φ', 'Pressure angle', 'degrees'],
  ],
  get concepts() { return concepts(); },
  get recap() { return recap(); },
};

/** Plain word first, then the term. */
export const GLOSSARY: readonly (readonly [string, string])[] = [
  ['wait', 'dwell'], ['angle the arm turns', 'swing'], ['line from the cam centre to the pivot', 'line of centres'], ['angle of the push', 'pressure angle'],
];

/** The version of the preset with a 30 degree return, shown in the roller choice. */
export const SHARP_RETURN = { settings: thirty, returnDeg: deg(thirty.returnDeg) } as const;
