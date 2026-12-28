// C02 reading content: Overview, Concepts and Recap, with the words of draft/content.md. Numbers come from the model through view.ts and
// content.ts, apart from a few typed words and figures (topic SSOT 5.5); the tests check them against draft/fixtures.json. Wording is draft and has had no faculty review.
import type { LessonData } from '../../src/shared/gears/lesson';
import { CASES, at, onRise } from './content';
import { SHAPE_FACTORS } from './model';
import type { LawKey } from './model';
import { bottomDeg, fig, LAW_NAME, motionOf, partTimes, plain, sig3, START } from './view';

const pre = START, d = motionOf(pre), stroke = (kind: string) => d.segments.find((g) => g.kind === kind)!;
const riseTime = stroke('rise').duration, deg = (x: number) => plain(x) + '°';
const riseEnd = pre.riseDeg, returnStart = pre.riseDeg + pre.topDeg, returnEnd = returnStart + pre.returnDeg;
const times = partTimes(pre).seconds;
/** A law's largest velocity or acceleration, as a multiple of h/T or h/T². */
const factor = (key: LawKey, order: 0 | 1) => fig(SHAPE_FACTORS[key][order].value, 3);
const quarter = (['uniform-velocity', 'simple-harmonic', 'uniform-acceleration', 'cycloidal'] as const).map((riseLaw) => fig(at({ ...pre, riseLaw }, pre.riseDeg / 4).s, 2) + ' mm');
const twice = motionOf({ ...pre, rpm: 2 * pre.rpm }), twiceRise = twice.segments.find((g) => g.kind === 'rise')!.duration;
/** Gravity as a size to compare an acceleration with: the standard value, 9.80665 m/s². */
export const STANDARD_GRAVITY = 9.80665;

/** What each of the four acceleration plots shows, for a screen reader. */
export const ACCELERATION_WORDS = {
  'uniform-velocity': 'Zero all the way, with a “not finite” mark at each end.',
  'simple-harmonic': 'Starts high, falls smoothly, crosses zero half way and ends the same size below zero.',
  'uniform-acceleration': 'A level positive value for the first half, then the same level below zero, lower in size than simple harmonic’s peak.',
  cycloidal: 'Starts at zero, peaks a quarter of the way, crosses zero half way, dips as far below at three quarters and returns to zero; its peak is the highest.',
} as const;

/** The words for each figure: a caption where the drawing has one, and the text that a screen reader hears. */
export const FIGURES = {
  overview: { title: 'A follower and the displacement diagram', caption: `The cam turns at ${pre.rpm} rev/min. The follower rises ${pre.liftMm} mm in a tenth of a second, waits, comes back and waits again.`,
    text: `A follower in its guide beside a dial that shows how far the cam has turned; the cam’s shape is not drawn. Next to it, a graph of the follower’s height against the cam angle: it climbs from 0 to ${pre.liftMm} mm, stays level, falls back to 0 and stays level.` },
  diagram: { title: 'The displacement diagram', caption: `Rise ${deg(pre.riseDeg)}, dwell ${deg(pre.topDeg)}, return ${deg(pre.returnDeg)}, dwell ${deg(bottomDeg(pre))}, lift ${pre.liftMm} mm.`,
    text: `The curve climbs from 0 to ${pre.liftMm} mm between 0° and ${deg(riseEnd)}, stays at ${pre.liftMm} mm to ${deg(returnStart)}, comes down between ${deg(returnStart)} and ${deg(returnEnd)}, and stays at 0 until 360°.` },
  times: { title: 'The diagram with a time axis', caption: 'The same diagram, with seconds under the degrees.',
    text: `The same curve with times marked: ${times[1]!} s at ${deg(riseEnd)}, ${times[2]!} s at ${deg(returnStart)}, ${times[3]!} s at ${deg(returnEnd)} and ${times[4]!} s at 360°.` },
  stroke: { title: 'One stroke', caption: 'u marked at 0, 1/4, 1/2, 3/4 and 1.', text: 'A single rising curve with five equally spaced marks.' },
  'four-laws': { title: 'Four laws, one stroke', caption: 'The four displacement curves, each in its own line style and named.',
    text: 'All four curves start at 0 and end at the full lift. Uniform velocity is a straight line. The other three start flat and end flat; cycloidal stays lowest at the start.' },
  jump: { title: 'A jump in acceleration', caption: 'The acceleration of a simple harmonic rise. The filled dot is the value on the side that owns the angle.',
    text: 'The acceleration starts at zero, jumps to a positive value, falls smoothly through zero to a negative value, and jumps back to zero.' },
  accelerations: { title: 'Four accelerations', caption: 'The acceleration over one rise for each law, on one fixed scale.',
    text: `Four plots of the acceleration over one rise, on the same scale. Uniform velocity: ${ACCELERATION_WORDS['uniform-velocity']} Simple harmonic: ${ACCELERATION_WORDS['simple-harmonic']} Uniform acceleration and retardation: ${ACCELERATION_WORDS['uniform-acceleration']} Cycloidal: ${ACCELERATION_WORDS.cycloidal}` },
  'stroke-third': { title: 'The rise of this example', caption: `A mark one third of the way along, at 50°.`,
    text: `A simple harmonic rise from 0 to ${CASES.P001.liftMm} mm over ${deg(CASES.P001.riseDeg)} of cam turn, flat at both ends, with a mark one third of the way along (50°), where the follower is ${fig(at(CASES.P001, 50).s, 2)} mm up.` },
  'diagram-reading': { title: 'Displacement diagram of this motion', caption: 'The lift is marked. No times are shown.',
    text: `A displacement diagram: a curve rising to ${CASES.P101.liftMm} mm at ${deg(CASES.P101.riseDeg)}, level to ${deg(CASES.P101.riseDeg + CASES.P101.topDeg)}, falling to 0 at ${deg(CASES.P101.riseDeg + CASES.P101.topDeg + CASES.P101.returnDeg)}, then level to 360°.` },
} as const;
export type FigureKey = keyof typeof FIGURES;

/** What a student can do at the end, in plain words. */
export const GOALS = [
  'Read a displacement diagram and turn any cam angle into a time.',
  'For a named law, find the displacement, velocity and acceleration at a cam angle, with their signs, and the largest values.',
  'Find where the velocity, the acceleration or the jerk jumps, and say what each jump means.',
  'Rank the four laws for one stroke, and say what a faster cam or a longer stroke does to them.',
] as const;

const rise90 = onRise({ ...pre, riseDeg: 90, topDeg: pre.topDeg + pre.riseDeg - 90 }, 'simple-harmonic').acceleration, rise120 = onRise(pre, 'cycloidal').acceleration;

export const lesson: LessonData = {
  topicId: 'C02',
  overview: {
    question: `Four ways to lift a follower ${pre.liftMm} mm in a tenth of a second. Which needs the least acceleration, and which asks for an acceleration that is not a finite number?`,
    paragraphs: [
      'A cam on a packaging line lifts a pusher, holds it while a carton slides under, and lowers it again, once every turn. An engine’s valve is opened the same way. Before anyone cuts the cam, someone has to decide how the follower should move: how fast it starts, how fast it goes, and how it stops.',
      'That choice is called the motion law. In this topic you will compare four of them on one motion.',
    ],
    guess: `The follower rises ${pre.liftMm} mm while the cam turns ${deg(pre.riseDeg)}. Which law do you think needs the smallest acceleration: moving at a steady speed, or starting and stopping gently?`,
    guessNote: 'Write your guess down. The experiment will show you.',
    figure: 'overview', figureTitle: FIGURES.overview.title,
    prior: [{ to: '/lab/C01/concepts', label: 'Cam and follower basics', text: 'You followed one point of the follower, its trace point, and measured how far it was above its lowest position. Here you choose how that point should move.' }],
  },
  scope: 'This topic is about the motion of the follower along its line, not about the shape of the cam that gives it. The cam turns at one steady speed and the follower always touches it. Nothing here shows springs, forces or wear. One turn of the cam has four parts, in this order: a rise, a wait at the top, a return and a wait at the bottom. A wait is called a dwell. A cam angle where one piece of the motion ends and the next begins is called a join; uniform acceleration and retardation also has a join half way through each stroke. At a join, the values shown are those of the piece that starts there. On a motion that rises over 120° and waits to 180°, the values shown at exactly 180° are those of the return, not of the wait. Draft content, faculty review pending.',
  symbols: [
    ['h', 'Lift: how far the follower travels in all', 'mm'], ['θ', 'Cam angle, measured from the start of the rise', 'degrees or rad'], ['β', 'Cam angle taken by one stroke (rise or return)', 'degrees or rad'],
    ['u', 'Fraction of the stroke done, from 0 to 1', 'none'], ['ω', 'Cam speed', 'rad/s'], ['N', 'Cam speed', 'rev/min'], ['t', 'Time from the start of the rise', 's'], ['T', 'Time taken by one stroke', 's'],
    ['s', 'Displacement of the follower above its lowest position', 'mm'], ['v', 'Velocity of the follower, up positive', 'm/s'], ['a', 'Acceleration of the follower, up positive', 'm/s²'], ['j', 'Jerk: how fast the acceleration changes', 'm/s³'],
    ['f(u)', 'The motion law: fraction of the lift done at fraction u of the stroke', 'none'],
  ],
  concepts: [
    { id: 'diagram', title: 'The displacement diagram', gist: 'One turn of the cam makes one picture.', figure: 'diagram',
      body: ['Put the cam angle along the bottom, from 0° to 360°, and the follower’s height above its lowest position up the side.', 'The picture shows a rise, a wait at the top, a return and a wait at the bottom. The height of the picture is the lift. The width of each part is the cam angle it takes.'],
      check: { task: 'Where on the rise is the follower moving fastest?', options: ['At the start of the rise.', 'Half way up the rise.', 'At the top of the rise.'], answer: 1,
        replies: ['The curve is flat at the start, so the follower is only just beginning to move.', 'Right. The curve is steepest there.', 'The curve has levelled off there: the follower is just coming to rest.'] } },
    { id: 'time', title: 'From cam angle to time', gist: 'The shape of the diagram does not depend on speed. How fast the follower moves does.', figure: 'times',
      body: ['A cam at N rev/min turns at ω = 2πN/60 rad/s.', 'The time to turn through θ is t = θ/ω. A stroke of cam angle β takes T = β/ω.',
        `At ${pre.rpm} rev/min one turn takes ${sig3(d.turnTime)} s, so a ${deg(pre.riseDeg)} rise takes ${sig3(riseTime)} s.`,
        'Turn the cam twice as fast and the velocity doubles, the acceleration becomes four times as large and the jerk eight times as large.'],
      equations: ['ω = 2πN/60', 't = θ/ω', 'T = β/ω'],
      check: { task: `At ${2 * pre.rpm} rev/min, how long does the ${deg(pre.riseDeg)} rise take?`, options: [`${sig3(twiceRise)} s.`, `${sig3(riseTime)} s.`, `${sig3(2 * riseTime)} s.`], answer: 0,
        replies: ['Right. Twice the speed takes half the time.', `That is the time at ${pre.rpm} rev/min.`, 'A faster cam takes less time, not more.'] } },
    { id: 'stroke', title: 'One law, any stroke', gist: 'Write every law for a stroke of unit size, then stretch it to fit your lift and your time.', figure: 'stroke',
      body: ['u is the fraction of the stroke already done: u = (θ − θ₀)/β, where θ₀ is the cam angle where the stroke starts.', 'A rise is s = h f(u). A return is s = h(1 − f(u)): the same law, turned upside down.',
        'Velocity v = (h/T) f′(u). Acceleration a = (h/T²) f″(u). Jerk j = (h/T³) f‴(u). On a return all three change sign. Here f′(u) is the slope of f against u, f″(u) is the slope of f′, and f‴(u) is the slope of f″.',
        'Up is positive, so the velocity on the way back down is negative.'],
      equations: ['u = (θ − θ₀)/β', 'rise: s = h f(u)', 'return: s = h(1 − f(u))', 'v = (h/T) f′(u)', 'a = (h/T²) f″(u)', 'j = (h/T³) f‴(u)'],
      check: { task: 'On the return, is the velocity positive or negative?', options: ['Positive.', 'Negative.', 'Zero.'], answer: 1,
        replies: ['The follower is coming down, and up is positive.', 'Right. It is coming down, and up is positive.', 'It is zero only at the ends of the stroke and in the dwells.'] } },
    { id: 'laws', title: 'Four laws', gist: 'On the displacement diagram the four look much alike. Their velocity and acceleration do not.', figure: 'four-laws',
      body: ['Uniform velocity: f = u. The same distance for every degree.', 'Simple harmonic: f = (1 − cos πu)/2. Like the height of a point going half way round a circle of diameter h.',
        'Uniform acceleration and retardation: f = 2u² to half way, then 1 − 2(1 − u)². Speeds up steadily, then slows down steadily.', 'Cycloidal: f = u − sin(2πu)/(2π). Like a point on a rolling circle.',
        'A fifth law, the 3-4-5 polynomial f(u) = 10u³ − 15u⁴ + 6u⁵, is used in Cam design constraints. Simple harmonic motion up over 180° and down over 180° is exactly the motion of a flat face on the round disc cam of Cam and follower basics.',
        'A common mistake: a smooth-looking displacement curve does not mean a smooth motion.'],
      example: `At ${deg(pre.riseDeg / 4)} of a ${deg(pre.riseDeg)} rise (u = 1/4), with a ${pre.liftMm} mm lift, the four are at ${quarter.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
      check: { task: 'Which law will have the largest velocity half way up?', options: ['Uniform velocity.', 'Simple harmonic.', 'Uniform acceleration and cycloidal together.', 'All four are equal.'], answer: 2,
        replies: ['It has the smallest largest velocity, because it never needs to speed up.', 'Simple harmonic is next above uniform velocity, at π/2 times h/T.', 'Right. Both reach 2 h/T half way.', 'The curves cross half way up, but their slopes there differ.'] } },
    { id: 'jumps', title: 'Where a stroke meets a dwell', gist: 'A jump in one quantity makes the next quantity up not a finite number.', figure: 'jump',
      body: ['If the velocity jumps, the acceleration at that instant is not a finite number: no number, however large, describes a change in no time at all.', 'If the acceleration jumps, the jerk is not a finite number.',
        'Uniform velocity: the velocity jumps at both ends of a stroke.', 'Simple harmonic: the acceleration jumps at both ends.', 'Uniform acceleration and retardation: the acceleration jumps at both ends and also half way.',
        'Cycloidal: velocity and acceleration both start and end at zero, so neither jumps. Only the jerk jumps, and by a finite amount.', 'Common mistakes: the cycloidal law still has a jump, in its jerk; and a jump does not mean “very large”.'],
      check: { task: 'For uniform velocity, is the acceleration zero at the very start of the rise?', options: ['Yes, it is zero.', 'No, it is not a finite number.', 'It is very large but finite.'], answer: 1,
        replies: ['It is zero just before and just after, but at that instant the velocity changes in no time.', 'Right. The velocity changes in no time at all.', 'However large you choose it, a change in no time is larger.'] } },
    { id: 'choosing', title: 'Choosing a law', gist: 'The law with the smallest peak is not always the best.', figure: 'accelerations',
      body: ['For one stroke, the largest velocity is (h/T) times a number for that law, and the largest acceleration is (h/T²) times another.',
        'Uniform velocity: velocity 1; acceleration 0 inside the stroke, not finite at the ends.', `Simple harmonic: velocity π/2 = ${factor('simple-harmonic', 0)}; acceleration π²/2 = ${factor('simple-harmonic', 1)}.`,
        'Uniform acceleration and retardation: velocity 2; acceleration 4.', `Cycloidal: velocity 2; acceleration 2π = ${factor('cycloidal', 1)}.`,
        'Uniform acceleration and retardation has the smallest peak acceleration, simple harmonic next, cycloidal the largest.', 'A smaller peak is not the whole story: the law that never jumps in acceleration is the one with the largest peak.',
        'A longer stroke angle lowers every peak. Twice the angle takes twice the time, so the acceleration is a quarter.', 'A common mistake: doubling the cam speed makes the acceleration four times as large, not twice.'],
      check: { task: `A follower can rise with cycloidal motion over ${deg(pre.riseDeg)}, or simple harmonic motion over 90°. Which needs the smaller largest acceleration?`, options: [`Cycloidal over ${deg(pre.riseDeg)}.`, 'Simple harmonic over 90°.'], answer: rise120 < rise90 ? 0 : 1,
        replies: ['Right. The longer angle more than makes up for the larger number.', 'Its number is smaller, but over 90° the time is shorter, and the acceleration depends on the time squared.'] } },
    { id: 'limits', title: 'What this lab leaves out', gist: 'Everything here is for a perfect follower that always touches the cam.',
      body: [`The cam turns at one steady speed. Nothing here shows springs, forces or wear, or whether the follower would jump off at speed. You may compare an acceleration with standard gravity, ${fig(STANDARD_GRAVITY, 3)} m/s², as a size only.`] },
  ],
  recap: {
    ideas: [
      'A turn of the cam is a rise, a wait, a return and a wait. The four angles add to 360°. Displacement is measured up from the lowest position.',
      'The shape of the displacement diagram does not depend on speed. The velocity, acceleration and jerk do.',
      'Jumps where a stroke meets a wait. Uniform velocity: the velocity jumps, so the acceleration is not finite. Simple harmonic: the acceleration jumps, so the jerk is not finite. Uniform acceleration and retardation: the acceleration jumps at both ends and half way. Cycloidal: only the jerk jumps, by a finite amount.',
      'Judge a law by its velocity, its acceleration and its jumps, not by its displacement curve. Speed multiplies the acceleration by its square; a longer stroke angle divides it by the square.',
    ],
    formulas: [
      ['Cam speed', 'ω = 2πN/60', 'N in rev/min, ω in rad/s'], ['Time', 't = θ/ω; T = β/ω', 'angles in radians'], ['Fraction of a stroke', 'u = (θ − θ₀)/β', 'from 0 to 1'],
      ['Displacement', 'rise s = h f(u); return s = h(1 − f(u))', 'measured up from the lowest position'], ['Rates', 'v = (h/T) f′; a = (h/T²) f″; j = (h/T³) f‴', 'every sign reversed on a return'],
      [`Laws f(u): ${LAW_NAME['uniform-velocity']}, ${LAW_NAME['simple-harmonic']}`, 'u; (1 − cos πu)/2', 'one stroke'], [`${LAW_NAME['uniform-acceleration']}`, '2u², then 1 − 2(1 − u)²', 'first and second half'], [LAW_NAME.cycloidal, 'u − sin(2πu)/(2π)', 'one stroke'],
      ['Largest velocity ÷ (h/T)', '1, π/2, 2, 2', 'the four laws in that order'], ['Largest acceleration ÷ (h/T²)', '0, π²/2, 4, 2π', 'uniform velocity: 0 inside the stroke, not finite at its ends'],
    ],
    mistakes: [
      { wrong: 'A smooth curve means a smooth motion.', right: 'A smooth curve does not mean a smooth motion.' },
      { wrong: 'A steady speed is the gentlest way to lift.', right: 'A steady speed is not the gentlest way to lift: the velocity jumps at both ends.' },
      { wrong: 'The lowest peak acceleration is the best.', right: 'The lowest peak acceleration is not automatically the best.' },
      { wrong: 'A jump means a very large value.', right: 'A jump means a value that is not a finite number one level up.' },
      { wrong: 'Twice the speed gives twice the acceleration.', right: 'Twice the speed gives four times the acceleration.' },
      { wrong: 'The signs are the same on the way down.', right: 'On the way down, the signs of velocity and acceleration change.' },
      { wrong: 'The cycloidal law has no jumps at all.', right: 'The cycloidal law still has a jump, in its jerk.' },
    ],
    limits: 'A perfect follower, always in contact; one steady cam speed; no forces, springs or wear. Next, Translating cam profiles builds the cam that gives a chosen motion.',
    recall: [
      { objective: 'LO1', prompt: 'How long does a stroke of cam angle β take?', answer: 'T = β/ω, with β in radians and ω in rad/s.' },
      { objective: 'LO2', prompt: 'On a return, how do the displacement and the signs differ from a rise?', answer: 's = h(1 − f(u)), and the velocity, acceleration and jerk all change sign.' },
      { objective: 'LO3', prompt: 'What does a jump in acceleration mean for the jerk?', answer: 'The jerk at that instant is not a finite number.' },
      { objective: 'LO4', prompt: 'Which of the four laws never jumps in acceleration, and what does it cost?', answer: 'The cycloidal law. It has the largest peak acceleration of the four.' },
    ],
  },
};

/** Plain word first, then the term. */
export const GLOSSARY: readonly (readonly [string, string])[] = [
  ['wait', 'dwell'], ['how far it rises', 'lift'], ['how far it has moved', 'displacement'], ['how fast', 'velocity'], ['how fast the velocity changes', 'acceleration'], ['how fast the acceleration changes', 'jerk'],
];
